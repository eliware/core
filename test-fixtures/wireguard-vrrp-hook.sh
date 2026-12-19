#!/usr/bin/env bash
set -euo pipefail
case "$1" in
  master)
    ip route replace 192.0.2.20/32 dev eth0 src 192.0.2.10
    ip route replace 192.0.2.21/32 dev eth0 src 192.0.2.10
    node "$CORE_FIXTURE_SOURCE/test-fixtures/wireguard-live-promote.mjs"
    ip link set wg0 up
    ip route replace 10.200.0.2/32 dev wg0
    ;;
  backup|fault|stop)
    ip link set wg0 down
    ;;
esac
