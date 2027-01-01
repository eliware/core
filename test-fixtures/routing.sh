#!/usr/bin/env bash
set -euo pipefail
if [[ ${1:-} != --isolated ]]; then
  exec unshare --mount --net --uts --pid --fork --mount-proc --propagation private bash "$0" --isolated
fi
[[ $BASHPID == 1 && $(ip -o link show | wc -l) == 1 && $(getenforce) == Enforcing ]]
cd "$(dirname "$0")/.."
umask 077
mount -t tmpfs -o mode=0755 tmpfs /run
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
export PATH=${FRR_ROOT:-}/usr/bin:$PATH
wg genkey > /run/local
wg genkey > /run/remote
wg set wg0 private-key /run/local peer "$(wg pubkey < /run/remote)" allowed-ips 10.1.0.0/16 endpoint 198.51.100.2:51820
ip netns exec node1 wg set wg0 listen-port 51820 private-key /run/remote peer "$(wg pubkey < /run/local)" allowed-ips 10.0.0.1/32,192.0.2.2/32,192.0.2.9/32
ip -n node1 link set wg0 up
ip -n node1 route add 192.0.2.9/32 dev wg0
ip -n node1 route add 192.0.2.2/32 dev wg0
ip -n node1 route add 10.0.0.1 dev wg0
root=${FRR_ROOT:-}
export LD_LIBRARY_PATH=$root/usr/lib64:$root/usr/lib64/frr
export PATH=$root/usr/bin:$PATH
ip link set wg0 up
ip route add 10.1.0.0/16 dev wg0
ip addr add 192.0.2.9/24 dev eth0
ip addr add 198.51.100.9/24 dev eth1
bgp() {
  local i=$1 peer=$((3-$1)) ns=()
  if [[ $i == 2 ]]; then ns=(ip netns exec node0); fi
  mkdir /run/b$i
  touch /run/b$i/{vtysh,frr}.conf
  cat >/run/b$i/bgpd.conf <<EOF
router bgp 6500$i
 bgp router-id 192.0.2.$i
 no bgp ebgp-requires-policy
 no bgp network import-check
 neighbor 192.0.2.$peer remote-as 6500$peer
 neighbor 192.0.2.$peer timers 1 3
 address-family ipv4 unicast
  network 203.0.113.$i/32
  neighbor 192.0.2.$peer prefix-list CORE-TUNNEL out
 exit-address-family
exit
ip prefix-list CORE-TUNNEL seq 10 deny 10.1.0.0/16
ip prefix-list CORE-TUNNEL seq 20 permit any
EOF
  if [[ $i == 1 ]]; then sed -i '/network 203/i\  network 10.1.0.0/16' /run/b1/bgpd.conf; fi
  "${ns[@]}" "$root/usr/libexec/frr/bgpd" -S -Z -n -f /run/b$i/bgpd.conf -i /run/b$i/pid --vty_socket /run/b$i >/run/b$i/log 2>&1 &
}
trap 'tail -n 4 /run/b*/log' EXIT
ulimit -n 4096
bgp 1
bgp 2
peer(){ vtysh --vty_socket /run/b2 --config_dir /run/b2 -d bgpd -c "show bgp ipv4 unicast json"; }
vty(){ vtysh --vty_socket /run/b1 --config_dir /run/b1 -d bgpd "$@"; }
sleep 3
export FRR_ROOT=$root
run(){
 node --input-type=module - "$1" <<'JS'
import routing from "./src/routing/command.mjs";
import {execFileSync} from "node:child_process";
const load=()=>({group:"edge",client:"192.0.2.2",probe:"10.1.0.1",lan:"eth0",route:"10.1.0.0/16",via:"192.0.2.2",bindings:[["eth0","192.0.2.9"],["eth1","198.51.100.9"]],peers:[{address:"192.0.2.2",bfd:false,receive:{"203.0.113.2/32":"192.0.2.2"},advertise:["203.0.113.1/32"]}]});
const exec=(file,args,options)=>{
 if(file.endsWith("systemctl"))return "active";
 if(file.endsWith("vtysh"))args.unshift("--vty_socket","/run/b1","--config_dir","/run/b1");
 if(file.endsWith("wg")||file.endsWith("vtysh"))file=process.env.FRR_ROOT+file;
 return execFileSync(file,args,{...options,env:{...options.env,LD_LIBRARY_PATH:process.env.LD_LIBRARY_PATH}});
};
process.exitCode=routing([process.argv[2]],{write:console.log,exec,load});
JS
}
expect_change(){
  local expected=$1
  for i in {1..30}; do
    peer >/run/peer
    if grep -q '203.0.113.1/32' /run/peer; then
      if grep -q '10.1.0.0/16' /run/peer; then
        if [[ $expected == on ]]; then return; fi
      elif [[ $expected == off ]]; then return; fi
    fi
    sleep .2
  done
  return 1
}
pending(){ run reconcile && exit 1 || [[ $? == 1 ]]; }
expect_change off
pending
sleep 1.1
run reconcile || :
expect_change on
run check
ip netns exec node0 ping -q -c1 -W1 10.1.0.1
ip -n node1 route replace blackhole 192.0.2.9/32
pending
expect_change on
pending
expect_change off
ip -n node1 route replace 192.0.2.9/32 dev wg0
pending
sleep 1.1
run reconcile || :
expect_change on
run check
remote(){ vtysh --vty_socket /run/b2 --config_dir /run/b2 -d bgpd -c "configure terminal" -c "router bgp 65002" "$@"; }
remote -c "neighbor 192.0.2.1 shutdown"
sleep .4
pending
ip netns exec node0 ping -q -c1 -W1 10.1.0.1
remote -c "no neighbor 192.0.2.1 shutdown"
expect_change on
run check
run withdraw
expect_change off
pending
sleep 1.1
run reconcile || :
expect_change on
ip addr del 198.51.100.9/24 dev eth1
ip addr del 192.0.2.9/24 dev eth0
run reconcile || :
expect_change off
remote -c "address-family ipv4 unicast" -c "network 10.1.0.0/16" -c end -c "configure terminal" -c "ip prefix-list CORE-TUNNEL seq 5 permit 10.1.0.0/16"
ip route replace 10.1.0.0/16 via 192.0.2.2 dev eth0
sleep 1.5
run reconcile
trap - EXIT
echo "Routing checks passed."
