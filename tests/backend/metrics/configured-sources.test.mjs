import { expect, test } from "@jest/globals";
import selectConfiguredMetricSources from "../../../src/backend/metrics/configured-sources.mjs";

test("selects built-in metric sources when the catalog is empty", () => {
  expect(selectConfiguredMetricSources(undefined).map(({ metric }) => metric.type)).toEqual([
    "interfaces",
    "routes",
    "arp",
    "frr",
    "vrrp",
    "firewall",
    "wireguard-peers",
    "ntp",
  ]);
});

test("replaces built-ins and keeps all matching catalog sources", () => {
  const catalog = {
    components: [
      { id: "wan", name: "WAN", metrics: [{ type: "interfaces" }, { type: "interfaces" }] },
      { id: "dns", name: "DNS", metrics: [{ type: "dns-cache" }] },
      { id: "empty", name: "Empty" },
    ],
  };
  const configured = selectConfiguredMetricSources(catalog);
  expect(configured.filter(({ metric }) => metric.type === "interfaces")).toEqual([
    { component: catalog.components[0], metric: catalog.components[0].metrics[0] },
    { component: catalog.components[0], metric: catalog.components[0].metrics[1] },
  ]);
  expect(configured.map(({ component }) => component.id)).toEqual([
    "wan",
    "wan",
    "routes",
    "arp",
    "frr",
    "vrrp",
    "firewall",
    "wireguard-peers",
    "ntp",
    "dns",
  ]);
});
