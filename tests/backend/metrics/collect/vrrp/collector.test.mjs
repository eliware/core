import { expect, jest, test } from "@jest/globals";
const refreshSnapshot = jest.fn();
const readSnapshot = jest.fn();
jest.unstable_mockModule(
  "../../../../../src/backend/metrics/collect/vrrp/snapshot/refresher.mjs",
  () => ({
    default: refreshSnapshot,
  }),
);
jest.unstable_mockModule(
  "../../../../../src/backend/metrics/collect/vrrp/snapshot/reader.mjs",
  () => ({
    default: readSnapshot,
  }),
);
const { default: collectVrrpSnapshot } =
  await import("../../../../../src/backend/metrics/collect/vrrp/collector.mjs");

test("requests then reads the VRRP snapshot", async () => {
  const metric = { type: "vrrp", path: "/state" };
  const dependencies = { readFile: jest.fn() };
  refreshSnapshot.mockResolvedValue(undefined);
  readSnapshot.mockResolvedValue("snapshot");
  await expect(collectVrrpSnapshot(metric, dependencies)).resolves.toBe("snapshot");
  expect(refreshSnapshot).toHaveBeenCalledWith(metric, dependencies);
  expect(readSnapshot).toHaveBeenCalledWith(metric, dependencies);
});
