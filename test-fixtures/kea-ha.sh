#!/usr/bin/env bash
set -euo pipefail
if [[ ${1:-} != --isolated ]]; then
  exec unshare --mount --net --uts --pid --fork --mount-proc --propagation private bash "$0" --isolated
fi
[[ $BASHPID == 1 && $(ip -o link show | wc -l) == 1 && $(getenforce) == Enforcing ]]
cd "$(dirname "$0")/.."
mount -t tmpfs tmpfs /run
root=${KEA_ROOT:-}
hooks=$root/usr/lib64/kea/hooks
for net in lan wan; do
  ip link add "$net" type bridge
  ip link set "$net" up
done
ns() { ip netns exec "$@"; }
for n in a b c; do
  ip netns add "$n"
  ns "$n" ip link set lo up
  for net in lan wan; do
    ip link add "$n$net" type veth peer name "$net$n" netns "$n"
    ip link set "$n$net" master "$net" up
    ns "$n" ip link set "$net$n" name "$net" up
  done
done
ns a ip addr add 192.0.2.1/24 dev lan
ns b ip addr add 192.0.2.2/24 dev lan
ns a ip addr add 192.0.2.254/24 dev lan
ns a ip addr add 198.51.100.5/24 dev wan
start() {
  local n=$1 ip=192.0.2.$2 dir=/run/$1
  mkdir -p "$dir"
  cat >"$dir/kea.json" <<EOF
{"Dhcp4":{
 "interfaces-config":{"interfaces":["lan/$ip"]},
 "lease-database":{"type":"memfile","name":"$dir/leases.csv","lfc-interval":0},
 "hooks-libraries":[{"library":"$hooks/libdhcp_lease_cmds.so"},
 {"library":"$hooks/libdhcp_ha.so","parameters":{"high-availability":[{
 "this-server-name":"$n","mode":"load-balancing","heartbeat-delay":500,"max-response-delay":2000,"max-unacked-clients":5,"max-ack-delay":5000,
 "peers":[{"name":"a","role":"primary","url":"http://192.0.2.1:8000/"},
 {"name":"b","role":"secondary","url":"http://192.0.2.2:8000/"}]}]}}],
 "subnet4":[{"id":1,"interface":"lan","subnet":"192.0.2.0/24","pools":[{"pool":"192.0.2.50 - 192.0.2.100"}]}]}}
EOF
  ns "$n" env KEA_HOOKS_PATH="$hooks" LD_LIBRARY_PATH="$root/usr/lib64" KEA_PIDFILE_DIR="$dir" KEA_LOCKFILE_DIR="$dir" KEA_DHCP_DATA_DIR="$dir" "$root/usr/sbin/kea-dhcp4" -d -c "$dir/kea.json" >"$dir/log" 2>&1 &
}
trap 'grep -Eh "HA_STATE|ERROR|UNACKED" /run/{a,b}/log | tail -5' EXIT
wan() {
  local dir=/run/$1
  cat >"$dir/wan.json" <<EOF
{"Dhcp4":{
 "interfaces-config":{"interfaces":["wan/198.51.100.6"]},
 "lease-database":{"type":"memfile","name":"$dir/wan.csv","lfc-interval":0},
 "subnet4":[{"id":2,"interface":"wan","subnet":"198.51.100.0/24",
 "reservations":[{"hw-address":"02:00:00:00:00:02","ip-address":"198.51.100.50"}]}]}}
EOF
  ns "$1" env LD_LIBRARY_PATH="$root/usr/lib64" KEA_PIDFILE_DIR="$dir" KEA_LOCKFILE_DIR="$dir" KEA_DHCP_DATA_DIR="$dir" "$root/usr/sbin/kea-dhcp4" -c "$dir/wan.json" >>"$dir/log" 2>&1 &
  sleep .4
}
ns b ip addr add 198.51.100.6/24 dev wan
ns c ip link set lan address 02:00:00:00:00:01
ns c ip link set wan address 02:00:00:00:00:02
ns c ip addr add 192.0.2.200/24 dev lan
ns c ip addr add 198.51.100.200/24 dev wan
start a 1
start b 2
wan b
for n in a b; do
  for i in {1..100}; do
    grep -q HA_LOCAL_DHCP_ENABLE "/run/$n/log" && break
    sleep .1
  done
  grep -q HA_LOCAL_DHCP_ENABLE "/run/$n/log"
done
verify() {
  local pid=0
  if compgen -G "/run/$1/wan*.pid" >/dev/null; then pid=$(cat /run/"$1"/wan*.pid); fi
  ns "$1" node --input-type=module - "$pid" <<'JS'
import dhcp from "./src/dhcp/command.mjs";
import command from "./src/cli/system-command.mjs";
const run=(tool,...args)=>tool.endsWith("/systemctl")?{stdout:process.argv[2]}:command(tool,...args);
process.exitCode=await dhcp(["check","wan","198.51.100.6"],{run,write:console.log});
JS
}
verify a
verify b
client() {
  ns c python3 - "$@" <<'PY'
import socket, struct, sys, time
dev, mode, suffix = sys.argv[1:]
mac = bytes([2,0,0,0,0,int(suffix)])
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.setsockopt(socket.SOL_SOCKET, socket.SO_BINDTODEVICE, dev.encode())
s.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)
s.bind(('',68))
s.settimeout(3)
zero = bytes(4)
broadcast = '255.255.255.255'
ip = socket.inet_ntoa
def request(kind, expected, target=broadcast, ci=zero, extra=b''):
    xid = time.time_ns() & 0xffffffff
    header = struct.pack('!BBBBIHH4s12x6s202x',1,1,6,0,xid,0,32768 if ci==zero else 0,ci,mac)
    s.sendto((header+b'\x63\x82\x53\x63\x35\x01'+bytes([kind])+extra+b'\xff').ljust(300,b'\0'),(target,67))
    packet = s.recv(4096)
    assert packet[0]==2 and packet[4:8]==header[4:8]
    options = {}
    i = 240
    while packet[i]!=255:
        code,length = packet[i:i+2]
        options[code] = packet[i+2:i+2+length]
        i += length+2
    assert options[53] == bytes([expected])
    return packet[16:20],options[54]
path = '/run/'+dev+suffix
if mode=='new':
    addr,server = request(1,2)
    assert request(3,5,extra=b'\x32\x04'+addr+b'\x36\x04'+server)==(addr,server)
    with open(path,'wb') as f: f.write(addr+server)
else:
    with open(path,'rb') as f: addr,server = f.read(4),f.read(4)
    if mode=='rebind':
        renewed,server=request(3,5,broadcast,addr)
        assert renewed==addr
        with open(path,'wb') as f: f.write(addr+server)
    else:
        assert request(3,5,ip(server),addr)==(addr,server)
assert ip(server) in (['192.0.2.1','192.0.2.2'] if dev=='lan' else ['198.51.100.5','198.51.100.6'])
print(ip(addr),ip(server))
PY
}
lease() {
  local result
  result=$(client "$@")
  echo "$* $result"
  if [[ $2 == new ]]; then ns c ip addr add "${result% *}/24" dev "$1"; ns c ip addr flush dev "$1" to "$(echo "$result" | cut -d. -f1-3).200/32"; fi
  if [[ $1 == wan ]]; then [[ $result == "198.51.100.50 198.51.100.6" ]]; return; fi
  for n in a b; do grep -Fq "${result% *}," "/run/$n/leases.csv"; done
}
lease lan new 1
lease wan new 2
sleep 1
lease lan renew 1
lease wan renew 2
ns a ip addr del 192.0.2.254/24 dev lan
ns b ip addr add 192.0.2.254/24 dev lan
ns b ip addr del 198.51.100.6/24 dev wan
ns a ip addr add 198.51.100.6/24 dev wan
ns c ip neigh flush dev wan
kill "$(cat /run/b/wan*.pid)"
wan a
verify a
verify b
lease lan renew 1
lease wan renew 2
cp /run/a/wan.json /run/a/saved.json
echo '{' >/run/a/wan.json
kill -HUP "$(cat /run/a/wan*.pid)"
sleep 1
grep -E 'ERROR.*(RECONFIG|CONFIG|RELOAD)' /run/a/log
mv /run/a/saved.json /run/a/wan.json
verify a
lease wan renew 2
lease lan renew 1
kill "$(cat /run/b/kea*.pid)"
sleep 4
ns c python3 - <<'PY'
import socket, struct, time
s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM)
s.setsockopt(socket.SOL_SOCKET,socket.SO_BINDTODEVICE,b'lan')
s.setsockopt(socket.SOL_SOCKET,socket.SO_BROADCAST,1)
s.bind(('',68))
for i in range(10,50):
    packet=struct.pack('!BBBBIHH16x6s202x',1,1,6,0,i,10,32768,bytes([2,0,0,0,0,i]))
    s.sendto((packet+b'\x63\x82\x53\x63\x35\x01\x01\xff').ljust(300,b'\0'),('255.255.255.255',67))
    time.sleep(.02)
PY
sleep 2
grep 'to PARTNER-DOWN' /run/a/log
ns c ip addr flush dev lan
ns c ip addr add 192.0.2.200/24 dev lan
result=$(client lan new 1)
echo "solo $result"
ns c ip addr add "${result% *}/24" dev lan
client lan renew 1
expiry=$(awk -F, -v ip="${result% *}" '$1==ip {t=$5} END {print t}' /run/a/leases.csv)
lease wan renew 2
start b 2
sleep 6
grep HA_SYNC_SUCCESSFUL /run/b/log
grep -Fq ",$expiry," /run/b/leases.csv
lease lan rebind 1
lease lan renew 1
trap - EXIT
