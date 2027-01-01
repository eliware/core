#!/usr/bin/env bash
set -euo pipefail
if [[ ${1:-} != --isolated ]]; then
  exec unshare --mount --net --uts --pid --fork --mount-proc --propagation private bash "$0" --isolated
fi
[[ $BASHPID == 1 && $(ip -o link show | wc -l) == 1 && $(getenforce) == Enforcing ]]
cd "$(dirname "$0")/.."
umask 077
for path in /run /etc/NetworkManager /var/lib/NetworkManager; do
  mount -t tmpfs -o mode=0755 tmpfs "$path"
done
mkdir -p /run/dbus /etc/NetworkManager/system-connections
cat >/run/bus.conf <<'EOF'
<busconfig>
<type>system</type>
<listen>unix:path=/run/dbus/system_bus_socket</listen>
<policy context="default">
<allow user="root"/><allow own="*"/><allow send_destination="*"/><allow receive_sender="*"/>
</policy>
</busconfig>
EOF
dbus-daemon --config-file=/run/bus.conf --fork
cat >/etc/NetworkManager/NetworkManager.conf <<'EOF'
[main]
plugins=keyfile
dns=none
hostname-mode=none
auth-polkit=false
no-auto-default=*
[keyfile]
unmanaged-devices=interface-name:lan0;interface-name:client;interface-name:lo
EOF
mkdir /run/enforce
mount --bind /sys/fs/selinux /run/enforce
mount -t sysfs -o ro sysfs /sys
mount --bind /run/enforce /sys/fs/selinux
getenforce
ip link set lo up
ip netns add outside
ip link add wan0 type veth peer name uplink netns outside
ip -n outside link set lo up
ip -n outside link set uplink up
ip -n outside addr add 192.0.2.1/24 dev uplink
ip -n outside addr add 203.0.113.1/32 dev lo
ip link add lan0 type veth peer name client
ip link set lan0 up
ip link set client up
ip addr add 198.51.100.1/24 dev lan0
mkdir -p /run/udev/data
echo "I:1" >"/run/udev/data/n$(cat /sys/class/net/wan0/ifindex)"
start_manager() {
  NetworkManager --no-daemon --log-level=INFO --log-domains=ALL >/run/nm.log 2>&1 &
  manager=$!
  for i in {1..50}; do
    if nmcli -t general status >/dev/null 2>&1; then break; fi
    sleep .1
  done
  nmcli device set wan0 managed yes
  sleep .3
}
start_manager
ip netns add inside
ip link set client netns inside
ip -n inside link set client up
ip -n inside addr add 198.51.100.2/24 dev client
ip -n inside route add default via 198.51.100.1
ip -n outside route add 198.51.100.0/24 via 198.51.100.1 dev uplink onlink
sysctl -q -w net.ipv4.ip_forward=1
cat >/etc/NetworkManager/core-wan.json <<'EOF'
{"device":"wan0","gateway":"192.0.2.1","metric":10,"repairMissing":true,"repairFrom":["192.0.2.4"]}
EOF
route_cli() {
  node bin/core-cli.mjs route "$1"
}
verify() {
  route_cli check
  ip -4 route get 203.0.113.1 from 198.51.100.2 iif lan0 | grep -q 'via 192.0.2.1 dev wan0'
  ip netns exec inside ping -q -c 1 -W 2 203.0.113.1 >/dev/null
}
nmcli con add type ethernet ifname wan0 con-name wan ipv6.method disabled ipv4.method disabled ipv4.routes "0.0.0.0/0 192.0.2.1 10 onlink=true"
nmcli -w 6 con up wan
[[ -z $(ip -4 -o addr show dev wan0) ]]
verify
kill "$manager"
wait "$manager" || true
ip route flush default dev wan0
start_manager
for i in {1..50}; do
  if ip route show default | grep -q 'via 192.0.2.1'; then break; fi
  sleep .1
done
verify
nmcli device reapply wan0
verify
ip -n outside link set uplink down
sleep 6
ip -n outside link set uplink up
ip -n outside route add 198.51.100.0/24 via 198.51.100.1 dev uplink onlink
for i in {1..60}; do
  if ip route show default | grep -q 'via 192.0.2.1'; then break; fi
  sleep .1
done
verify
ip link add tunnel0 type dummy
ip link set tunnel0 up
ip route add 198.18.0.0/15 dev tunnel0
ip route add default dev tunnel0 metric 500
before=$(ip route show dev tunnel0)
promote() {
  ip addr add 192.0.2.9/29 dev wan0
  route_cli repair
  verify
}
demote() {
  ip addr del 192.0.2.9/29 dev wan0
  route_cli repair
  verify
}
promote
ip addr del 192.0.2.9/29 dev wan0
promote
demote
ip route change default via 192.0.2.4 dev wan0 proto static metric 10 onlink
if route_cli check; then exit 1; fi
route_cli repair
verify
ip monitor route >/run/events &
monitor=$!
sleep .1
route_cli repair >/run/healthy 2>&1
sleep .1
kill "$monitor"
wait "$monitor" || true
[[ ! -s /run/events && ! -s /run/healthy ]]
[[ $before == "$(ip route show dev tunnel0)" ]]
nmcli connection modify wan ipv4.routes ""
nmcli device reapply wan0
if route_cli repair; then exit 1; fi
ip route add default via 192.0.2.1 dev wan0 onlink
ip netns exec inside ping -q -c 1 -W 2 203.0.113.1 >/dev/null
[[ $before == "$(ip route show dev tunnel0)" ]]
dispatcher=/etc/NetworkManager/dispatcher.d/90-core-route-reconcile
install -d -m 0755 "$(dirname "$dispatcher")"
install -m 0755 /dev/null "$dispatcher"
restorecon "$dispatcher"
matchpathcon -V "$dispatcher"
[[ $(stat -c "%u:%g:%a" "$dispatcher") == 0:0:755 ]]
[[ $(getenforce) == Enforcing ]]
echo "WAN forwarding and rollback passed."
