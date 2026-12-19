#!/usr/bin/env bash
set -euo pipefail
mount -t tmpfs tmpfs /run
mount -t tmpfs tmpfs /tmp
ip link add wg0 type wireguard
ip address add 10.200.0.1/32 dev wg0
wg set wg0 private-key "$CORE_FIXTURE_DIR/$CORE_FIXTURE_NODE/wg.key" listen-port 51820 \
  peer "$CORE_FIXTURE_PUBLIC" allowed-ips 10.200.0.2/32 persistent-keepalive 1
if [[ $CORE_FIXTURE_BOOTSTRAP == 1 ]]; then
  wg set wg0 peer "$CORE_FIXTURE_PUBLIC" endpoint 192.0.2.20:51820
fi
node "$CORE_FIXTURE_SOURCE/test-fixtures/wireguard-peer-agent.mjs" &
agent=$!
daemon=
cleanup() {
  ip link set wg0 down 2>/dev/null || true
  if [[ -n $daemon ]]; then kill "$daemon" 2>/dev/null || true; wait "$daemon" 2>/dev/null || true; fi
  kill "$agent" 2>/dev/null || true
  wait "$agent" 2>/dev/null || true
}
trap cleanup EXIT
trap 'exit 0' TERM INT
keepalived --dont-fork --vrrp --no-syslog --log-console --use-file "$CORE_FIXTURE_DIR/$CORE_FIXTURE_NODE/keepalived.conf" &
daemon=$!
wait "$daemon"
