import { expect, test } from "@jest/globals";
import builtInSources from "../../../src/backend/metrics/built-in.mjs";

test("defines default sources for core router metrics", () => {
  expect(builtInSources.map(({ metric }) => metric.type)).toEqual([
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
