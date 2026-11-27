import { expect, jest, test } from "@jest/globals";
import collectServiceMetric from "../../../../../src/backend/metrics/collect/services.mjs";

test("reads and summarizes a lease file", async () => {
  const readFile = jest.fn().mockResolvedValue("");
  await expect(
    collectServiceMetric(
      { type: "dhcp-leases", path: "/leases", format: "dnsmasq" },
      { readFile, now: () => new Date(0) },
    ),
  ).resolves.toEqual({ totals: { activeLeases: 0 } });
  expect(readFile).toHaveBeenCalledWith("/leases", "utf8");
});
