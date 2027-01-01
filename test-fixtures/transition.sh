#!/usr/bin/env bash
set -euo pipefail
if [[ ${1:-} != --isolated ]]; then
  exec unshare --mount --net --uts --pid --fork --mount-proc --propagation private bash "$0" --isolated
fi
[[ $BASHPID == 1 && $(ip -o link show | wc -l) == 1 && $(getenforce) == Enforcing ]]
cd "$(dirname "$0")/.."
umask 077
mount -t tmpfs -o mode=0755 tmpfs /run
mount -t tmpfs -o mode=0700 tmpfs /etc/eliware
mkdir /etc/eliware/core
sysctl -qw net.ipv4.ip_forward=1
for n in 0 1; do
  ip netns add "node$n"
  ip link add "eth$n" type veth peer name eth0 netns "node$n"
  ip link set "eth$n" up
  ip -n "node$n" link set eth0 up
  ip -n "node$n" link set lo up
done
ip addr add 192.0.2.1/24 dev eth0
ip addr add 198.51.100.1/24 dev eth1
ip -n node0 addr add 192.0.2.2/24 dev eth0
ip -n node1 addr add 198.51.100.2/24 dev eth0
ip -n node0 route add default via 192.0.2.1
ip -n node1 route add 192.0.2.0/24 via 198.51.100.1
ip link add wg0 type wireguard
ip -n node1 link add wg0 type wireguard
ip addr add 10.0.0.1/32 dev wg0
ip -n node1 addr add 10.1.0.1/32 dev wg0
wg genkey > /run/local
wg genkey > /run/remote
wg set wg0 private-key /run/local peer "$(wg pubkey < /run/remote)" allowed-ips 10.1.0.0/16 endpoint 198.51.100.2:51820
ip netns exec node1 wg set wg0 listen-port 51820 private-key /run/remote peer "$(wg pubkey < /run/local)" allowed-ips 10.0.0.1/32
ip -n node1 link set wg0 up
ip -n node1 route add 10.0.0.1 dev wg0
forward() { ip netns exec node0 ping -c1 -W2 198.51.100.2 >/dev/null; }
tunnel() { ping -I 10.0.0.1 -c1 -W2 10.1.0.1 >/dev/null; }
withdrawn() {
  [[ -z $(ip route show exact 10.1.0.0/16) ]]
  ! ip -o link show wg0 | grep -qw UP
  forward
}
run() {
  node --input-type=module - "$@" <<'JS'
import {execFileSync} from "node:child_process";
import transition from "./src/transition/command.mjs";
import fs from "node:fs";
import replication from "./test-fixtures/replication.mjs";
import site from "./test-fixtures/transition.mjs";
import policy from "./src/transition/policy.mjs";
const replica=replication(fs);
replica.io.openSync=(file,...args)=>file==="/var/log/conntrackd.log"?fs.openSync("/dev/null","r"):fs.openSync(file,...args);
const [cause,mode]=process.argv.slice(2);
const args=["edge",cause];
if(cause!=="recover")args.push(String(Date.now()));
process.exitCode=await transition(args,{
 io:replica.io,write:console.log,
 load:()=>policy(site().fs,"edge","lab-a"),
 wan:()=>({device:"eth1"}),
 repair:async()=>0,
 exec:(file,params,options)=>{
   if(file.endsWith("/systemctl"))return "active";
   if(file.endsWith("/conntrackd"))return replica.run(params);
   if(mode==="deny"&&params[2]==="add"){
     return execFileSync("/usr/bin/setpriv",["--bounding-set=-net_admin",file,...params],options);
   }
   const result=execFileSync(file,params,options);
   if(mode==="kill"&&params[0]==="link")process.kill(process.pid,"SIGKILL");
   return result;
 }
});
JS
}
forward
if [[ -n ${LEGACY_CLI:-} ]]; then
  [[ $(ip netns exec node1 node "$LEGACY_CLI" --version) == 20.1.1 ]]
  ip netns exec node1 node "$LEGACY_CLI" --help >/run/peer-help
  if grep -q "core-cli transition" /run/peer-help; then exit 1; fi
  ip -n node1 addr add 198.51.100.9/24 dev eth0
  run recover
  withdrawn
  ip -n node1 addr del 198.51.100.9/24 dev eth0
fi
ip addr add 192.0.2.9/24 dev eth0
ip addr add 198.51.100.9/24 dev eth1
run master deny && exit 1 || [[ $? == 1 ]]
grep -q degraded /run/core-transition-edge.json
withdrawn
run master kill 2>/run/out && exit 1 || [[ $? == 137 ]]
grep -q promoting /run/core-transition-edge.json
forward
run recover
run address >/run/event1 &
first=$!
run address >/run/event2 &
second=$!
wait "$first"
wait "$second"
tunnel
forward
ip addr del 192.0.2.9/24 dev eth0
ip addr del 198.51.100.9/24 dev eth1
run backup kill 2>/run/out && exit 1 || [[ $? == 137 ]]
grep -q demoting /run/core-transition-edge.json
forward
run recover
withdrawn
run stop
grep -q fault /run/core-transition-edge.json
echo "Transition recovery passed."
node --input-type=module <<'JS'
import fs from "node:fs";
import assert from "node:assert/strict";
import events from "./src/backend/availability/events.mjs";
const file="/etc/eliware/core/events-edge.json";
assert.equal(fs.statSync(file).mode & 0o777,0o600);
const history=JSON.parse(fs.readFileSync(file,"utf8"));
const recent=events("edge",history,[],Date.now());
assert.ok(recent.some(item=>item.result==="failed"));
assert.ok(recent.some(item=>item.cause==="recover" && item.result==="completed"));
assert.equal(recent.at(-1).cause,"stop");
assert.equal(recent.at(-1).connectivity,"unknown");
console.log("Verified private transition history across processes.");
JS
