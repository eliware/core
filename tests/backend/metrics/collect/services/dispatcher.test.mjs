import { expect, jest, test } from "@jest/globals";

const collectors = Object.fromEntries(
  ["haproxy", "leases", "dnsCache", "dnsZones", "ntp", "firewall", "wireGuard"].map((name) => [
    name,
    jest.fn(() => Promise.resolve(name)),
  ]),
);

jest.unstable_mockModule("../../../../../src/backend/metrics/collect/services/haproxy.mjs", () => ({
  default: collectors.haproxy,
}));
jest.unstable_mockModule("../../../../../src/backend/metrics/collect/services/leases.mjs", () => ({
  default: collectors.leases,
}));
jest.unstable_mockModule(
  "../../../../../src/backend/metrics/collect/services/dns/cache.mjs",
  () => ({ default: collectors.dnsCache }),
);
jest.unstable_mockModule(
  "../../../../../src/backend/metrics/collect/services/dns/zones.mjs",
  () => ({ default: collectors.dnsZones }),
);
jest.unstable_mockModule("../../../../../src/backend/metrics/collect/services/ntp.mjs", () => ({
  default: collectors.ntp,
}));
jest.unstable_mockModule(
  "../../../../../src/backend/metrics/collect/services/firewall/collector.mjs",
  () => ({
    default: collectors.firewall,
  }),
);
jest.unstable_mockModule(
  "../../../../../src/backend/metrics/collect/services/wireguard.mjs",
  () => ({
    default: collectors.wireGuard,
  }),
);

const { default: dispatchServiceMetric } =
  await import("../../../../../src/backend/metrics/collect/services/dispatcher.mjs");

test.each([
  ["haproxy", "haproxy", true],
  ["dhcp-leases", "leases", true],
  ["dns-cache", "dnsCache", true],
  ["dns-zones", "dnsZones", true],
  ["ntp", "ntp", false],
  ["firewall", "firewall", false],
  ["wireguard-peers", "wireGuard", false],
])("dispatches %s metrics to the matching collector", async (type, collector, acceptsMetric) => {
  const metric = { type };
  const options = { repositoryPath: "/repo" };
  const result = await dispatchServiceMetric(metric, options);

  expect(result).toBe(collector);
  expect(collectors[collector]).toHaveBeenCalledWith(
    ...(acceptsMetric ? [metric, options] : [options]),
  );
});

test("rejects unsupported service metric types", async () => {
  await expect(dispatchServiceMetric({ type: "unknown" }, {})).rejects.toThrow(
    "Unsupported service metric type",
  );
});
