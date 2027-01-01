#!/usr/bin/env bash
set -euo pipefail
if [[ ${1:-} != --isolated ]]; then
  exec unshare --mount --net --uts --pid --fork --mount-proc --propagation private bash "$0" --isolated
fi
[[ $BASHPID == 1 && $(ip -o link show | wc -l) == 1 && $(getenforce) == Enforcing ]]
cd "$(dirname "$0")/.."
mount -t tmpfs -o mode=0755 tmpfs /run
mount -t tmpfs tmpfs /var/log
mount -t tmpfs -o mode=0700 tmpfs /root
root=${CT_ROOT:-}
export LD_LIBRARY_PATH=$root/usr/lib64
export PATH=$root/usr/sbin:$root/usr/bin:$PATH
mkdir -p /run/{lock,sshd}
umask 077
for net in lan wan; do
  ip link add "$net" type bridge
  ip link set "$net" up
done
ns() { ip netns exec "$@"; }
for n in a b c d; do
  ip netns add "$n"
  ns "$n" ip link set lo up
  for net in lan wan; do
    ip link add "$n$net" type veth peer name "$net$n" netns "$n"
    ip link set "$n$net" master "$net" up
    ns "$n" ip link set "$net$n" name "$net" up
  done
done
ip link add sync1 netns a type veth peer name sync2 netns b
ct() { ns "$1" conntrackd -C "/run/$1.conf" "${@:2}"; }
router() {
  local n=$1 i=$2 peer=$((3-$2))
  ns "$n" ip link set "sync$i" up
  ns "$n" ip addr add "203.0.113.$i/24" dev "sync$i"
  ns "$n" ip addr add "192.0.2.$i/24" dev lan
  ns "$n" ip addr add "198.51.100.$i/24" dev wan
  ns "$n" sysctl -qw net.ipv4.ip_forward=1
  ns "$n" sysctl -qw net.netfilter.nf_conntrack_tcp_loose=0
  ns "$n" nft -f - <<'NFT'
table ip filter {
 chain forward {
  type filter hook forward priority filter; policy drop;
  ct state established,related accept
  iifname "lan" tcp flags syn accept
  ip protocol icmp accept
 }
}
table ip nat {
 chain postrouting {
  type nat hook postrouting priority srcnat;
  oifname "wan" snat to 198.51.100.9
 }
}
NFT
  [[ $(ns "$n" conntrack -C) == 0 ]]
  cat >"/run/$n.conf" <<EOF
Sync {
 Mode FTFW { }
 UDP {
  IPv4_address 203.0.113.$i
  IPv4_Destination_Address 203.0.113.$peer
  Port 3780
  Interface sync$i
  Checksum on
 }
}
General {
 HashSize 32768
 HashLimit 131072
 LogFile /run/$n.log
 LockFile /run/$n.lock
 UNIX { Path /run/$n.ctl }
 Filter From Userspace { Protocol Accept { TCP } }
}
EOF
  ct "$n" >"/run/$n.out" 2>&1 &
}
trap 'tail -n 3 /run/{data/log,ssh,http,a.log,b.log}' EXIT
router a 1
router b 2
ns c ip addr add 192.0.2.10/24 dev lan
ns d ip addr add 198.51.100.10/24 dev wan
ns c ip route add default via 192.0.2.9
vip() {
  ns "$1" ip addr "$2" 192.0.2.9/24 dev lan
  ns "$1" ip addr "$2" 198.51.100.9/24 dev wan
}
vip a add
sleep .5
if [[ -n $root ]]; then
  mkdir -p /run/pg/usr/{bin,share,lib64}
  cp "$root"/usr/bin/{initdb,postgres,pg_ctl} /run/pg/usr/bin
  cp -r "$root"/usr/share/pgsql /run/pg/usr/share/
  cp -r "$root"/usr/lib64/pgsql /run/pg/usr/lib64/
  cp -a "$root"/usr/lib64/libpq* /run/pg/usr/lib64/
  export LD_LIBRARY_PATH=/run/pg/usr/lib64:$LD_LIBRARY_PATH
  chmod -R a+rX /run/pg
  export PATH=/run/pg/usr/bin:$PATH
fi
mkdir /run/data
chown nobody /run/data
pg() { ns d setpriv --reuid=nobody --regid=nobody --clear-groups "$@"; }
pg initdb -U lab -D /run/data -A trust --no-locale >/dev/null
echo 'host postgres lab 198.51.100.9/32 trust' >>/run/data/pg_hba.conf
pg pg_ctl -D /run/data -l /run/data/log -o "-h 198.51.100.10 -c logging_collector=off -k /run/data" start
ssh-keygen -q -t ed25519 -N '' -f /run/server
ssh-keygen -q -t ed25519 -N '' -f /run/client
ns d /usr/sbin/sshd -D -e -f /dev/null -h /run/server -o ListenAddress=198.51.100.10 -o AuthorizedKeysFile=/run/client.pub -o PasswordAuthentication=no -o PermitRootLogin=prohibit-password -o ForceCommand=/usr/bin/cat >/run/ssh 2>&1 &
openssl req -x509 -newkey rsa:2048 -nodes -subj /CN=lab -addext subjectAltName=IP:198.51.100.10 -keyout /run/key -out /run/cert 2>/dev/null
ns d python3 - <<'PY' >/run/http 2>&1 &
import http.server, ssl
class Echo(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def do_GET(self):
        self.send_response(200)
        self.send_header('Content-Length','2')
        self.end_headers()
        self.wfile.write(b'ok')
server=http.server.HTTPServer(('198.51.100.10',443),Echo)
tls=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
tls.load_cert_chain('/run/cert','/run/key')
server.socket=tls.wrap_socket(server.socket,server_side=True)
server.serve_forever()
PY
sleep .3
replicate() {
  ns "$1" node --input-type=module - "$1" "$2" <<'JS'
import replicate from "./src/transition/replicate.mjs";
import {execFileSync} from "node:child_process";
import fs from "node:fs";
const [router,role]=process.argv.slice(2);
const active=role==="active";
const metrics={};
const path="/run/"+router+".json";
const previous=fs.existsSync(path)?JSON.parse(fs.readFileSync(path)):undefined;
replicate({active,previous,changed:role!=="sample",owns:()=>active,metrics,now:Date.now,
 io:{...fs,openSync:()=>fs.openSync("/run/"+router+".log","r")},
 command:(file,...args)=>{
 if(file.endsWith("systemctl"))return "active";
 args[1]="/run/"+router+".conf";
 return execFileSync("conntrackd",args,{encoding:"utf8",timeout:5000});
 }});
fs.writeFileSync(path,JSON.stringify(metrics));
console.log(router,JSON.stringify(metrics));
if(active&&(metrics.committed!==3||!metrics.ready))process.exitCode=1;
JS
}
replicate a sample
replicate b sample
ns c python3 -u - <<'PY' &
import http.client,ssl,subprocess,time,pathlib,signal
signal.alarm(30)
host='198.51.100.10'
def pipe(cmd):
    return subprocess.Popen(cmd.split(),stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
ssh=pipe('ssh -F /dev/null -i /run/client -o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=/run/known root@'+host+' cat')
db=pipe('psql -qAtX -v ON_ERROR_STOP=1 -h '+host+' -U lab postgres')
web=http.client.HTTPSConnection(host,context=ssl.create_default_context(cafile='/run/cert'),timeout=4)
web.connect()
web.auto_open=False
sock=web.sock
def ask(proc,query):
    proc.stdin.write(query+'\n')
    proc.stdin.flush()
    answer=proc.stdout.readline().strip()
    assert answer
    return answer
pid=ask(db,'select pg_backend_pid();')
for phase in ['initial','to-b','to-a']:
    while phase!='initial' and not pathlib.Path('/run/'+phase).exists(): time.sleep(.01)
    assert ask(ssh,phase)==phase
    print(phase,'SSH passed')
    web.request('GET','/')
    assert web.getresponse().read()==b'ok' and web.sock is sock
    print(phase,'HTTPS passed')
    assert ask(db,'select pg_backend_pid();')==pid
    print(phase,'PostgreSQL passed')
    pathlib.Path('/run/'+phase+'.ok').touch()
PY
client=$!
wait_for() {
  for i in {1..200}; do
    if [[ -e /run/$1.ok ]]; then return; fi
    kill -0 "$client"
    sleep .03
  done
  return 1
}
wait_for initial
handoff() {
  local old=$1 new=$2
  for i in {1..50}; do
    if [[ $(ct "$new" -e |grep -c ESTABLISHED) == 3 ]]; then break; fi
    sleep .1
  done
  [[ $(ct "$new" -e |grep -c ESTABLISHED) == 3 ]]
  local start
  start=$(date +%s%3N)
  vip "$old" del
  vip "$new" add
  ns c ip neigh flush dev lan
  ns d ip neigh flush dev wan
  replicate "$new" active
  replicate "$old" standby
  ns c ping -q -c1 -W1 198.51.100.10 >/dev/null
  echo "to-$new first ping after $(( $(date +%s%3N) - start )) ms"
  touch "/run/to-$new"
  wait_for "to-$new"
}
handoff a b
handoff b a
wait "$client"
trap - EXIT
