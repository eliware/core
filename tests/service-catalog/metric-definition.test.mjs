import { expect, test } from "@jest/globals";
import validateMetricDefinition from "../../src/service-catalog/metric-definition.mjs";

test.each([
  { type: "interfaces" },
  { type: "routes" },
  { type: "arp" },
  { type: "frr" },
  { type: "vrrp", path: "/run/keepalived.json", pidPath: "/run/keepalived_vrrp.pid" },
  { type: "haproxy", socketPath: "/run/haproxy/admin.sock" },
  { type: "dhcp-leases", format: "isc", path: "/var/lib/dhcp/dhcpd.leases" },
  { type: "dhcp-leases", format: "dnsmasq", path: "/var/lib/misc/dnsmasq.leases" },
  { type: "dhcp-leases", format: "kea-csv", path: "/var/lib/kea/leases.csv" },
  { type: "dns-cache", path: "/var/cache/named.stats" },
  { type: "dns-zones", path: "/eliware/router/var/named/zones" },
  { type: "ntp" },
  { type: "firewall" },
  { type: "wireguard-peers" },
])("accepts the supported metric definition %j", (metric) => {
  expect(validateMetricDefinition(metric)).toBe(true);
});

test.each([
  null,
  "interfaces",
  [],
  { type: "exec", command: "rm" },
  { type: "interfaces", extra: true },
  { type: "ntp", extra: true },
  { type: "firewall", extra: true },
  { type: "wireguard-peers", extra: true },
  { type: "routes", extra: true },
  { type: "arp", extra: true },
  { type: "frr", extra: true },
  { type: "vrrp", path: "relative" },
  { type: "vrrp", pidPath: "/run/a\n" },
  { type: "haproxy" },
  { type: "haproxy", socketPath: "/run/a", extra: true },
  { type: "haproxy", socketPath: 2 },
  { type: "haproxy", socketPath: "/run/a\n" },
  { type: "dhcp-leases", format: "bad", path: "/var/lease" },
  { type: "dhcp-leases", format: "isc", path: "relative" },
  { type: "dhcp-leases", format: "isc", path: "/var/a\n" },
  { type: "dns-cache", path: "relative" },
  { type: "dns-cache", path: "/var/a\n" },
])("rejects the unsupported metric definition %j", (metric) => {
  expect(validateMetricDefinition(metric)).toBe(false);
});
