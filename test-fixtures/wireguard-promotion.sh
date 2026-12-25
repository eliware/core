#!/usr/bin/env bash
set -euo pipefail
trap 'echo "WireGuard fixture failed at line $LINENO." >&2' ERR

# All links and namespace mounts stay inside a private network and mount namespace.
if [[ ${1:-} != --isolated ]]; then
  exec unshare --mount --net --propagation private -- bash "$0" --isolated
fi

if [[ $(readlink /proc/self/ns/net) == $(readlink "/proc/$PPID/ns/net") ||
      $(readlink /proc/self/ns/mnt) == $(readlink "/proc/$PPID/ns/mnt") ]]; then
  echo "Private network and mount namespaces are required." >&2
  exit 1
fi

mount -t tmpfs tmpfs /run
mkdir -p /run/netns
work=$(mktemp -d)
cleanup() {
  ip netns del router-a 2>/dev/null || true
  ip netns del router-b 2>/dev/null || true
  ip netns del nat 2>/dev/null || true
  ip netns del remote 2>/dev/null || true
  rm -rf -- "$work"
}
trap cleanup EXIT
umask 077
wg genkey > "$work/router.key"
wg genkey > "$work/remote.key"
router_public=$(wg pubkey < "$work/router.key")
remote_public=$(wg pubkey < "$work/remote.key")
ip link set lo up
ip link add bridge0 type bridge
ip link set bridge0 up
for node in router-a router-b nat; do
  ip netns add "$node"
  ip -n "$node" link set lo up
  ip link add "v-$node" type veth peer name eth0 netns "$node"
  ip link set "v-$node" master bridge0
  ip link set "v-$node" up
  ip -n "$node" link set eth0 up
done
ip netns add remote
ip -n remote link set lo up
ip -n nat link add eth1 type veth peer name eth0 netns remote
ip -n nat link set eth1 up
ip -n remote link set eth0 up
ip -n router-a address add 192.0.2.11/24 dev eth0
ip -n router-b address add 192.0.2.12/24 dev eth0
ip -n nat address add 192.0.2.20/24 dev eth0
ip -n nat address add 192.0.2.21/24 dev eth0
ip -n nat address add 10.90.0.1/24 dev eth1
ip -n remote address add 10.90.0.2/24 dev eth0
ip -n remote route add default via 10.90.0.1
ip netns exec nat sysctl -q -w net.ipv4.ip_forward=1
ip netns exec nat iptables -t nat -A PREROUTING -i eth0 -d 192.0.2.20 -p udp --dport 51820:51821 -j DNAT --to-destination 10.90.0.2
ip netns exec nat iptables -t nat -A PREROUTING -i eth0 -d 192.0.2.21 -p udp --dport 51820:51821 -j DNAT --to-destination 10.90.0.2
ip netns exec nat iptables -t nat -A POSTROUTING -s 10.90.0.0/24 -o eth0 -j SNAT --to-source 192.0.2.20
ip -n remote link add wg0 type wireguard
ip netns exec remote wg set wg0 private-key "$work/remote.key" listen-port 51820 peer "$router_public" allowed-ips 10.200.0.1/32
ip -n remote address add 10.200.0.2/32 dev wg0
ip -n remote link set wg0 up
ip -n remote route add 10.200.0.1/32 dev wg0

promote() {
  local node=$1 port=$2 mode=$3
  promotion_started=$(date +%s%N)
  ip -n "$node" address add 192.0.2.10/32 dev eth0
  ip -n "$node" route replace 192.0.2.20/32 dev eth0 src 192.0.2.10
  ip -n "$node" link add wg0 type wireguard
  ip netns exec "$node" wg set wg0 private-key "$work/router.key" listen-port 51820 peer "$remote_public" allowed-ips 10.200.0.2/32
  if [[ $mode == endpoint ]]; then
    ip netns exec "$node" wg set wg0 peer "$remote_public" endpoint "192.0.2.20:$port" persistent-keepalive 1
  fi
  ip -n "$node" address add 10.200.0.1/32 dev wg0
  ip -n "$node" link set wg0 up
  ip -n "$node" route add 10.200.0.2/32 dev wg0
}
demote() {
  ip -n "$1" link del wg0
  ip -n "$1" address del 192.0.2.10/32 dev eth0
}
verify() {
  local node=$1
  local handshake endpoint elapsed
  for attempt in {1..150}; do
    handshake=$(ip netns exec "$node" wg show wg0 latest-handshakes | awk '{print $2}')
    if [[ $handshake =~ ^[1-9][0-9]*$ ]]; then break; fi
    sleep 0.1
  done
  [[ $handshake =~ ^[1-9][0-9]*$ ]]
  elapsed=$(( ($(date +%s%N) - promotion_started) / 1000000 ))
  echo "$node handshake observed after ${elapsed}ms."
  ip netns exec "$node" ping -n -I wg0 -c 3 -W 2 10.200.0.2 > /dev/null
  ip netns exec remote ping -n -I wg0 -c 2 -W 2 10.200.0.1 > /dev/null
  handshake=$(ip netns exec "$node" wg show wg0 latest-handshakes | awk '{print $2}')
  endpoint=$(ip netns exec remote wg show wg0 endpoints | awk '{print $2}')
  [[ $handshake =~ ^[1-9][0-9]*$ && $endpoint == 192.0.2.10:51820 ]]
}

promote router-a 51820 endpoint
verify router-a
echo "Initial promotion verified."
demote router-a
promote router-b 51820 endpoint
verify router-b
echo "Failover verified."
demote router-b
promote router-a 51820 endpoint
verify router-a
echo "Failback verified."
demote router-a

# Measure passive recovery with only the remote peer configured to initiate.
ip netns exec remote wg set wg0 peer "$router_public" remove
ip netns exec remote wg set wg0 peer "$router_public" allowed-ips 10.200.0.1/32 endpoint 192.0.2.10:51820 persistent-keepalive 5
promote router-b 51820 none
verify router-b
echo "Passive recovery verified."
demote router-b

# Recreate the interface with no endpoint, then with a stale port.
ip netns exec remote wg set wg0 peer "$router_public" remove
ip netns exec remote wg set wg0 peer "$router_public" allowed-ips 10.200.0.1/32
promote router-b 51820 none
if ip netns exec router-b ping -n -I wg0 -c 1 -W 1 10.200.0.2 > /dev/null 2>&1; then
  echo "Missing endpoint unexpectedly passed." >&2
  exit 1
fi
echo "Missing endpoint rejected."
demote router-b
ip netns exec remote wg set wg0 listen-port 51821
promote router-b 51820 endpoint
if ip netns exec router-b ping -n -I wg0 -c 1 -W 1 10.200.0.2 > /dev/null 2>&1; then
  echo "Stale endpoint unexpectedly passed." >&2
  exit 1
fi
echo "Stale endpoint rejected."
if [[ -n ${CORE_SOURCE:-} ]]; then
ip netns exec nat iptables -t nat -R POSTROUTING 1 -s 10.90.0.0/24 -o eth0 -j SNAT --to-source 192.0.2.21
ip netns exec nat conntrack -F >/dev/null 2>&1
ip -n router-b route replace 192.0.2.21/32 dev eth0 src 192.0.2.10
ip netns exec router-b env CORE_SOURCE="$CORE_SOURCE" FIXTURE_PUBLIC="$remote_public" node --input-type=module - <<'NODE'
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { execFile } from "node:child_process";
import { mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
const { default: apply } = await import(pathToFileURL(process.env.CORE_SOURCE + "/src/backend/peer/wireguard/promote.mjs"));
const { default: createCache } = await import(pathToFileURL(process.env.CORE_SOURCE + "/src/backend/peer/wireguard/cache.mjs"));
const key = process.env.FIXTURE_PUBLIC;
const timestamp = new Date().toISOString();
const policy = { interface: "wg0", group: "gateway", peerPublicKey: key,
  virtualAddress: "192.0.2.10", endpointMode: "dynamic", maxAgeMs: 300000 };
const cache = createCache();
const directory = await mkdtemp(join(tmpdir(), "core-wireguard-"));
try {
  const observation = { address: "192.0.2.21", port: 51821, peerIdentity: key,
    group: "gateway", role: "MASTER", observedAt: timestamp, handshakeAt: timestamp };
  const local = { metrics: { components: [{ type: "vrrp", status: "healthy", checkedAt: timestamp,
    values: { instances: [{ name: "gateway", state: "BACKUP" }] } }] } };
  const input = { snapshot: { wireguardObservation: observation }, local, policy, directory };
  assert.equal(await cache.write(input), true);
  assert.equal(await cache.write(input), false);
  assert.equal((await stat(join(directory, "endpoint.json"))).mode & 0o077, 0);
  const result = await apply({
    policy, directory, run: promisify(execFile),
    readVrrp: async () => ({ instances: [{ name: "gateway", state: "MASTER" }] }),
  });
  assert.equal(result, "endpoint applied");
} finally {
  await rm(directory, { recursive: true, force: true });
}
NODE
else
  ip netns exec router-b wg set wg0 peer "$remote_public" endpoint 192.0.2.20:51821
fi
for attempt in {1..12}; do
  if ip netns exec router-b ping -n -I wg0 -c 1 -W 1 10.200.0.2 > /dev/null 2>&1; then break; fi
  sleep 1
done
verify router-b
ip -n remote link set wg0 down
if ip netns exec router-b ping -n -I wg0 -c 1 -W 1 10.200.0.2 > /dev/null 2>&1; then exit 1; fi
echo "WireGuard isolated promotion, endpoint change and blocked probe checks passed."
