import { expect, test } from "@jest/globals";
import renderMetrics from "../../../src/frontend/render/metrics.mjs";

function element(tag = "div") {
  return {
    tag,
    dataset: {},
    children: [],
    classList: { add() {} },
    append(...children) {
      this.children.push(...children);
    },
    replaceChildren() {
      this.children = [];
    },
    set className(value) {
      this.class = value;
    },
    set textContent(value) {
      this.text = value;
    },
  };
}

function createDocument() {
  const services = [
    "interfaces",
    "routing",
    "arp",
    "vrrp",
    "dns",
    "dhcp",
    "firewall",
    "vpn",
    "proxy",
    "system",
  ];
  const elements = Object.fromEntries([
    ["[data-metrics-checked-at]", element()],
    ["[data-summary-grid]", element()],
    ...services.map((view) => [`[data-service-view="${view}"]`, element()]),
  ]);
  return {
    elements,
    querySelector: (selector) => elements[selector] ?? null,
    querySelectorAll: () => services.map((view) => elements[`[data-service-view="${view}"]`]),
    createElement: (tag) => element(tag),
  };
}

function descendants(root, tag) {
  return [
    ...(root.tag === tag ? [root] : []),
    ...root.children.flatMap((child) => descendants(child, tag)),
  ];
}

test("renders service cards, parsed metric tables, and overview tiles", () => {
  const document = createDocument();
  renderMetrics(document, {
    checkedAt: "2026-11-19T12:00:00.000Z",
    components: [
      {
        name: "WAN",
        type: "interfaces",
        status: "healthy",
        checkedAt: "2026-11-26T12:00:00.000Z",
        values: {
          interfaces: 1,
          up: 1,
          rxBytes: 100,
          empty: "",
          unknown: null,
          links: [{ name: "eth0", address: { ipv4: "10.0.0.1" } }],
        },
      },
      {
        name: "Routing",
        type: "frr",
        status: "unavailable",
        detail: "FRR unavailable",
        values: null,
      },
      { name: "DNS", type: "dns-cache", status: "unknown", values: { counts: [1, 2] } },
      { name: "DHCP", type: "dhcp-leases", status: "healthy", values: {} },
      { name: "Firewall", type: "firewall", status: "healthy", values: {} },
      { name: "VPN", type: "wireguard-peers", status: "healthy", values: {} },
      { name: "Proxy", type: "haproxy", status: "healthy", values: {} },
      { name: "NTP", type: "ntp", status: "healthy", values: {} },
      { name: "VRRP", type: "vrrp", status: "healthy", values: {} },
      { name: "ARP", type: "arp", status: "healthy", values: {} },
      { name: "Routes", type: "routes", status: "healthy", values: {} },
      { name: "Other", type: "custom", status: "healthy", values: {} },
      { type: "custom", values: { state: "up" } },
    ],
  });
  expect(document.elements['[data-service-view="interfaces"]'].children).toHaveLength(1);
  expect(document.elements['[data-service-view="routing"]'].children).toHaveLength(2);
  expect(
    descendants(document.elements['[data-service-view="dns"]'], "td").map((cell) => cell.text),
  ).toEqual(["1", "2"]);
  expect(document.elements['[data-service-view="system"]'].children).toHaveLength(3);
  expect(document.elements["[data-summary-grid]"].children).toHaveLength(13);
  expect(document.elements["[data-metrics-checked-at]"].text).toContain("Local router checked");
});

test("reports empty metric configuration and safely handles a partial page", () => {
  const document = createDocument();
  renderMetrics(document, { components: [] });
  expect(document.elements["[data-summary-grid]"].children[0].text).toBe(
    "No service metrics are configured.",
  );
  renderMetrics({ querySelector: () => null }, {});
});

test("opens DNS zones into structured resource record tables", () => {
  const document = createDocument();
  renderMetrics(document, {
    components: [
      {
        name: "DNS zones",
        type: "dns-zones",
        status: "healthy",
        checkedAt: "2026-11-26T12:00:00.000Z",
        values: {
          zoneCount: 1,
          recordCount: 1,
          zones: [
            {
              name: "example.org.",
              recordCount: 1,
              records: [{ name: "www.example.org.", type: "A", data: "192.0.2.10" }],
            },
          ],
        },
      },
      {
        name: "Empty zone",
        type: "dns-zones",
        status: "healthy",
        values: { zones: [{ name: "empty.org.", recordCount: 0 }] },
      },
      { name: "Missing zone list", type: "dns-zones", status: "unavailable", values: {} },
    ],
  });
  const dnsView = document.elements['[data-service-view="dns"]'];
  expect(descendants(dnsView, "summary").map((item) => item.text)).toEqual([
    "example.org. · 1 records",
    "empty.org. · 0 records",
  ]);
  expect(descendants(dnsView, "td").map((cell) => cell.text)).toEqual([
    "www.example.org.",
    "A",
    "192.0.2.10",
  ]);
});

test("renders generic labels when peer data has no router name or local metrics", () => {
  const document = createDocument();
  renderMetrics(document, undefined, {
    routers: [{ status: { metrics: { components: [{ values: {}, status: null }] } } }],
  });
  expect(document.elements['[data-service-view="system"]'].children).toHaveLength(1);
  const missingPage = {
    querySelector: () => null,
    createElement: (tag) => element(tag),
  };
  renderMetrics(missingPage, { components: [{ type: "unknown", values: { state: "up" } }] });
});
