#!/usr/bin/env bash
set -euo pipefail
if [[ ${1:-} != --isolated ]]; then
  exec unshare --mount --net --propagation private bash "$0" --isolated
fi
if [[ $(readlink /proc/self/ns/net) == $(readlink "/proc/$PPID/ns/net") ||
      $(readlink /proc/self/ns/mnt) == $(readlink "/proc/$PPID/ns/mnt") ]]; then
  echo "Private network and mount namespaces are required." >&2
  exit 1
fi
export CORE_FIXTURE_SOURCE
CORE_FIXTURE_SOURCE=$(cd "$(dirname "$0")/.." && pwd)
export CORE_FIXTURE_DIR
CORE_FIXTURE_DIR=$(mktemp -d /root/core-vrrp-proof.XXXXXX)
chmod 700 "$CORE_FIXTURE_DIR"
work=$CORE_FIXTURE_DIR
declare -A processes=()
stop_node() {
  local name=$1 pid=${processes[$1]:-}
  if [[ -n $pid ]]; then
    kill "$pid" 2>/dev/null || true
    wait "$pid" 2>/dev/null || true
    unset 'processes[$name]'
  fi
}
cleanup() {
  stop_node a
  stop_node b
  for name in router-a router-b remote nat; do ip netns del "$name" 2>/dev/null || true; done
  [[ $work == /root/core-vrrp-proof.* ]] && rm -rf -- "$work"
}
trap cleanup EXIT
trap 'echo "VRRP fixture failed at line $LINENO." >&2' ERR
mount -t tmpfs tmpfs /run
mkdir -p /run/netns
node "$CORE_FIXTURE_SOURCE/test-fixtures/peer-token-setup.mjs"
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -keyout "$work/tls.key" -out "$work/tls.crt" \
  -subj /CN=core-fixture -addext 'subjectAltName=IP:192.0.2.11,IP:192.0.2.12' >/dev/null 2>&1
chmod 600 "$work/tls.key"
export CORE_FIXTURE_TLS_KEY="$work/tls.key" CORE_FIXTURE_TLS_CERT="$work/tls.crt"
export NODE_EXTRA_CA_CERTS="$work/tls.crt"
export CORE_FIXTURE_PUBLIC
CORE_FIXTURE_PUBLIC=$(cat "$work/remote.pub")
cat > "$work/hook" <<'HOOK'
#!/usr/bin/env bash
exec bash "$CORE_FIXTURE_SOURCE/test-fixtures/wireguard-vrrp-hook.sh" "$@"
HOOK
chmod 700 "$work/hook"
for name in a b; do
  mkdir -m 700 "$work/$name/cache"
  cat > "$work/$name/keepalived.conf" <<EOF
global_defs {
  script_user root
  enable_script_security
}
vrrp_instance gateway {
  state BACKUP
  interface eth0
  virtual_router_id 42
  priority $([[ $name == a ]] && echo 150 || echo 100)
  advert_int 1
  nopreempt
  unicast_src_ip 192.0.2.$([[ $name == a ]] && echo 11 || echo 12)
  unicast_peer {
    192.0.2.$([[ $name == a ]] && echo 12 || echo 11)
  }
  virtual_ipaddress {
    192.0.2.10/32 dev eth0
  }
  notify_master "$work/hook master"
  notify_backup "$work/hook backup"
  notify_fault "$work/hook fault"
  notify_stop "$work/hook stop"
}
EOF
done
ip link set lo up
ip link add bridge0 type bridge
ip link set bridge0 up
add_node() {
  local name=$1
  ip netns add "$name"
  ip -n "$name" link set lo up
  ip link add "v-$name" type veth peer name eth0 netns "$name"
  ip link set "v-$name" master bridge0
  ip link set "v-$name" up
  ip -n "$name" link set eth0 up
}
add_node router-a
add_node router-b
add_node nat
ip -n router-a address add 192.0.2.11/24 dev eth0
ip -n router-b address add 192.0.2.12/24 dev eth0
ip -n nat address add 192.0.2.20/24 dev eth0
ip -n nat address add 192.0.2.21/24 dev eth0
ip netns add remote
ip -n remote link set lo up
ip -n nat link add eth1 type veth peer name eth0 netns remote
ip -n nat address add 10.90.0.1/24 dev eth1
ip -n nat link set eth1 up
ip -n remote address add 10.90.0.2/24 dev eth0
ip -n remote link set eth0 up
ip -n remote route add default via 10.90.0.1
ip netns exec nat sysctl -q -w net.ipv4.ip_forward=1
ip netns exec nat iptables -t nat -A PREROUTING -i eth0 -d 192.0.2.20 -p udp --dport 51820 -j DNAT --to-destination 10.90.0.2
ip netns exec nat iptables -t nat -A PREROUTING -i eth0 -d 192.0.2.21 -p udp --dport 51821 -j DNAT --to-destination 10.90.0.2
ip netns exec nat iptables -t nat -A POSTROUTING -s 10.90.0.0/24 -o eth0 -j SNAT --to-source 192.0.2.20
ip -n remote link add wg0 type wireguard
ip netns exec remote wg set wg0 private-key "$work/remote.key" listen-port 51820 peer "$(cat "$work/router.pub")" allowed-ips 10.200.0.1/32
ip -n remote address add 10.200.0.2/32 dev wg0
ip -n remote link set wg0 up
ip -n remote route add 10.200.0.1/32 dev wg0
start_node() {
  local name=$1 bootstrap=$2 address=$3 peer=$4
  ip netns exec "router-$name" env \
    CORE_FIXTURE_NODE="$name" CORE_FIXTURE_BOOTSTRAP="$bootstrap" CORE_FIXTURE_ADDRESS="$address" \
    CORE_FIXTURE_PEER="https://$peer:9443/api/peer/status" CORE_FIXTURE_TOKEN="$work/$name/token.json" \
    CORE_FIXTURE_CACHE="$work/$name/cache" \
    CORE_FIXTURE_POLICY="{\"interface\":\"wg0\",\"group\":\"gateway\",\"peerPublicKey\":\"$CORE_FIXTURE_PUBLIC\",\"virtualAddress\":\"192.0.2.10\",\"allowedAddresses\":[\"192.0.2.20\",\"192.0.2.21\"],\"maxAgeMs\":300000}" \
    unshare --mount --propagation private bash "$CORE_FIXTURE_SOURCE/test-fixtures/wireguard-vrrp-node.sh" > "$work/$name.log" 2>&1 &
  processes[$name]=$!
}
wait_master() {
  local name=$1
  for attempt in {1..60}; do
    if ip -n "router-$name" -j address show dev eth0 | grep -q '"local":"192.0.2.10"'; then return; fi
    sleep 0.5
  done
  cat "$work/$name.log" >&2
  return 1
}
wait_cache() {
  local name=$1 address=$2 port=$3 local_address
  if [[ $name == a ]]; then local_address=192.0.2.11; else local_address=192.0.2.12; fi
  for attempt in {1..50}; do
    if ip netns exec "router-$name" node -e '
      fetch("https://" + process.argv[1] + ":9443/fixture/check")
        .then(r => r.json()).then(v => process.exit(v.reachable && v.address === process.argv[2] && v.port === Number(process.argv[3]) ? 0 : 1))
        .catch(() => process.exit(1))' "$local_address" "$address" "$port" 2>/dev/null; then return; fi
    sleep 1
  done
  cat "$work/$name.log" >&2
  return 1
}
wait_offline() {
  local name=$1 address=$2 expected=$3 port=$4
  for attempt in {1..30}; do
    if ip netns exec "router-$name" node -e '
      fetch("https://" + process.argv[1] + ":9443/fixture/check")
        .then(r => r.json()).then(v => process.exit(!v.reachable && v.address === (process.argv[2] === "none" ? null : process.argv[2]) && v.port === (process.argv[3] === "none" ? null : Number(process.argv[3])) ? 0 : 1))
        .catch(() => process.exit(1))' "$address" "$expected" "$port" 2>/dev/null; then return; fi
    sleep 1
  done
  return 1
}
verify() {
  local name=$1 endpoint=$2
  local started
  started=$(date +%s%3N)
  for attempt in {1..60}; do
    local learned source handshake
    learned=$(ip netns exec "router-$name" wg show wg0 endpoints | awk '{print $2}')
    source=$(ip netns exec remote wg show wg0 endpoints | awk '{print $2}')
    handshake=$(ip netns exec "router-$name" wg show wg0 latest-handshakes | awk '{print $2}')
    if [[ $learned == "$endpoint" && $source == 192.0.2.10:51820 && $handshake =~ ^[1-9][0-9]*$ ]] &&
       ip netns exec "router-$name" ping -n -I wg0 -c 1 -W 1 10.200.0.2 >/dev/null 2>&1; then
      echo "Router $name authenticated after $(( $(date +%s%3N) - started ))ms of observation."
      ip netns exec remote ping -n -I wg0 -c 2 -W 2 10.200.0.1 >/dev/null
      [[ $(ip netns exec remote wg show wg0 endpoints | awk '{print $2}') == 192.0.2.10:51820 ]]
      return
    fi
    sleep 0.5
  done
  cat "$work/$name.log" >&2
  return 1
}
start_node a 1 192.0.2.11 192.0.2.12
wait_master a
verify a 192.0.2.20:51820
start_node b 0 192.0.2.12 192.0.2.11
wait_cache b 192.0.2.20 51820
stop_node a
wait_master b
verify b 192.0.2.20:51820
echo "Authenticated failover passed."
ip netns del router-a
add_node router-a
ip -n router-a address add 192.0.2.11/24 dev eth0
rm -f -- "$work/a/cache/endpoint.json"
ip netns exec router-a iptables -A OUTPUT -d 192.0.2.12 -p tcp --dport 9443 -j REJECT
start_node a 0 192.0.2.11 192.0.2.12
wait_offline a 192.0.2.11 none none
ip netns exec router-a iptables -D OUTPUT -d 192.0.2.12 -p tcp --dport 9443 -j REJECT
wait_cache a 192.0.2.20 51820
echo "Fresh router namespace recovered its empty cache."
ip netns exec nat iptables -t nat -R POSTROUTING 1 -s 10.90.0.0/24 -o eth0 -j SNAT --to-source 192.0.2.21
ip netns exec nat conntrack -F >/dev/null 2>&1
ip netns exec remote wg set wg0 listen-port 51821 peer "$(cat "$work/router.pub")" endpoint 192.0.2.10:51820 persistent-keepalive 1
ip netns exec remote ping -n -I wg0 -c 2 -W 2 10.200.0.1 >/dev/null
wait_cache a 192.0.2.21 51821
ip netns exec router-a iptables -A OUTPUT -d 192.0.2.12 -p tcp --dport 9443 -j REJECT
wait_offline a 192.0.2.11 192.0.2.21 51821
stop_node b
wait_master a
verify a 192.0.2.21:51821
echo "Authenticated failback with changed address and port passed."
