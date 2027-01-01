#!/usr/bin/env bash
set -euo pipefail
if [[ ${1:-} != --isolated ]]; then
  exec unshare --mount --net --uts --pid --fork --mount-proc --propagation private bash "$0" --isolated "$@"
fi
[[ $BASHPID == 1 && $(ip -o link show | wc -l) == 1 && $(getenforce) == Enforcing ]]
cd "$(dirname "$0")/.."
umask 077
mount -t tmpfs -o mode=0755 tmpfs /run
root=${VRRP_ROOT:-}
interval=${2:-1}
[[ $interval == 1 || $interval == 0.25 ]]
ns(){ nsenter --net="/run/netns/r$1" -- "${@:2}"; }
for id in 1 2; do
  ip netns add "r$id"
  ns "$id" ip link set lo up
done
for dev in eth0 eth1; do
  ip link add "$dev" netns r1 type veth peer name "$dev" netns r2
done
cpu=$(awk '/Cpus_allowed_list/{print $2}' /proc/self/status | cut -d, -f1 | cut -d- -f1)
for id in 1 2; do
  ns "$id" ip link set eth0 up
  ns "$id" ip link set eth1 up
  ns "$id" ip addr add "192.0.2.$id/24" dev eth0
  ns "$id" sysctl -qw net.ipv4.ip_forward=1
  ns "$id" ip route add default via 198.51.100.254 dev eth1 proto static metric 10 onlink
  ns "$id" ip link add wg0 type wireguard
  "$root/usr/bin/wg" genkey >"/run/key$id"
  ns "$id" "$root/usr/bin/wg" set wg0 peer "$("$root/usr/bin/wg" pubkey <"/run/key$id")" allowed-ips 10.1.0.0/16
done
config(){
 local id=$1 peer=$((3-$1)) mode=$2
 cat >"/run/$id.conf" <<EOF
global_defs {
 router_id R$id
 vrrp_version 3
 script_user root
 enable_script_security
}
EOF
 for name in edge second; do
 cat >>"/run/$id.conf" <<EOF
vrrp_script check_$name {
 script "/usr/bin/node $PWD/test-fixtures/election.mjs $id $name $root"
 interval 1
 timeout 2
 rise 1
 fall 2
 init_fail
}
EOF
 done
 cat >>"/run/$id.conf" <<EOF
vrrp_sync_group EDGE {
 group {
  LAN
  WAN
 }
 track_script { check_edge }
}
EOF
 for name in LAN WAN OTHER; do
  local priority=$((102-id)) track="" dev=eth1
  case $name in
   LAN) vrid=11; dev=eth0; addr=192.0.2.9 ;;
   WAN) vrid=12; addr=198.51.100.9 ;;
   OTHER) vrid=13; addr=198.51.100.10; priority=$((99+id)); track="track_script { check_second }" ;;
  esac
  cat >>"/run/$id.conf" <<EOF
vrrp_instance $name {
 state BACKUP
 interface eth0
 virtual_router_id $vrid
 priority $priority
 advert_int $interval
 $mode
 unicast_src_ip 192.0.2.$id
 unicast_peer { 192.0.2.$peer }
 track_interface { eth1 }
 $track
 virtual_ipaddress {
  $addr/24 dev $dev
 }
}
EOF
 done
}
start(){
 config "$1" "$2"
 ns "$1" env LD_LIBRARY_PATH="$root/usr/lib64" taskset -c "$cpu" "$root/usr/sbin/keepalived" -n -l -G -P -f "/run/$1.conf" -p "/run/p$1" -r "/run/v$1" >>"/run/log$1" 2>&1 &
}
trap 'tail -n 7 /run/log[12]' EXIT
start 1 ""
start 2 ""
owns(){ ns "$1" ip -o -4 addr | grep -Fq " $2/24 "; }
wait_owner(){
 for i in {1..240};do
  if owns "$1" "$2";then return;fi
  sleep .05
 done
 return 1
}
normal(){
 owns 1 192.0.2.9 && owns 1 198.51.100.9 && owns 2 198.51.100.10 &&
 ! owns 2 192.0.2.9 && ! owns 2 198.51.100.9 && ! owns 1 198.51.100.10
}
repair(){
 if [[ -z $(ns "$1" ip route show default) ]]; then
  echo "Restoring the deleted on-link route on router $1"
  ns "$1" ip route add default via 198.51.100.254 dev eth1 proto static metric 10 onlink
 fi
}
events(){ grep -hE 'Entering (MASTER|FAULT) STATE' /run/log[12] |wc -l; }
wait_owner 1 192.0.2.9
wait_owner 2 198.51.100.10
sleep 3
normal
if [[ ${3:-} == maintenance ]]; then
  ha(){ node test-fixtures/maintenance.mjs "$@"; }
  sleep 2
  ha status
  ha check
  touch /run/offline
  ha maintenance enter && exit 1
  rm /run/offline
  normal
  node test-fixtures/maintenance.mjs switchover >/run/transfer &
  request=$!
  for i in {1..100};do
    if grep -q '"phase":"held"' /run/ha1.json; then break;fi
    sleep .05
  done
  grep -q '"phase":"held"' /run/ha1.json
  kill -KILL "$request"
  wait "$request" || [[ $? == 137 ]]
  wait_owner 2 192.0.2.9
  wait_owner 2 198.51.100.9
  repair 1
  ha verify | grep '"safeToStop":true'
  ha maintenance enter | grep '"safeToStop":true'
  touch /run/broken
  ha maintenance exit && exit 1
  rm /run/broken
  sleep 5
  ha maintenance exit
  wait_owner 1 192.0.2.9
  normal
  ha history | grep -q '"released"'
  trap - EXIT
  echo "Maintenance recovery passed."
  exit 0
fi
initial=$(events)
echo "Startup changes $initial"
[[ $initial == 3 ]]
grep -E 'Entering (MASTER|FAULT) STATE|succeeded' /run/log[12]
taskset -c "$cpu" bash -c 'while :; do :; done' &
load=$!
sleep 25
normal
changes=$(( $(events)-initial ))
echo "Interval $interval. Unexpected changes under load $changes"
[[ $changes == 0 ]]
start_time=$(date +%s%3N)
kill -KILL "$(cat /run/v1)" "$(cat /run/p1)"
ns 1 ip addr del 192.0.2.9/24 dev eth0
ns 1 ip addr del 198.51.100.9/24 dev eth1
wait_owner 2 192.0.2.9
wait_owner 2 198.51.100.9
echo "Abrupt loss to takeover $(( $(date +%s%3N)-start_time )) ms"
kill "$load"
repair 1
rm -f /run/{p,v}1
start 1 ""
sleep 1
if owns 1 192.0.2.9;then exit 1;fi
wait_owner 1 192.0.2.9
normal
echo "Automatic failback passed."
# Test a partition with no production traffic.
for id in 1 2;do
 ns "$id" nft -f - <<'EOF'
table ip cut {
 chain input {
  type filter hook input priority 0;
  ip protocol 112 drop
 }
}
EOF
done
wait_owner 1 198.51.100.10
wait_owner 2 192.0.2.9
owns 1 192.0.2.9
owns 2 198.51.100.10
echo "Partition produced duplicate owners."
touch /run/hold-1-second /run/hold-2-edge
sleep 3
normal
for id in 1 2;do ns "$id" nft delete table ip cut;done
rm /run/hold-1-second /run/hold-2-edge
sleep 5
normal
echo "Group isolation and recovery passed."
kill -TERM "$(cat /run/p1)"
wait_owner 2 192.0.2.9
sleep 2
repair 1
mv /run/log1 /run/previous
start 1 nopreempt
sleep 9
owns 2 192.0.2.9
if owns 1 192.0.2.9;then exit 1;fi
grep -q 'VRRP_Script(check_edge) succeeded' /run/log1
touch /run/hold-2-edge
wait_owner 1 192.0.2.9
normal
rm /run/hold-2-edge
echo "Manual failback passed."
trap - EXIT
