import { expect, jest, test } from "@jest/globals";
const requestSnapshot = jest.fn();
const readSnapshot = jest.fn();
jest.unstable_mockModule(
  "../../../../../src/backend/metrics/collect/vrrp/request-snapshot.mjs",
  () => ({
    default: requestSnapshot,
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
  requestSnapshot.mockResolvedValue(undefined);
  readSnapshot.mockResolvedValue("snapshot");
  await expect(collectVrrpSnapshot(metric, dependencies)).resolves.toBe("snapshot");
  expect(requestSnapshot).toHaveBeenCalledWith(metric, dependencies);
  expect(readSnapshot).toHaveBeenCalledWith(metric, dependencies);
});

test("reads the last snapshot when requesting an update fails", async () => {
  const metric = { type: "vrrp", path: "/state" };
  const dependencies = {};
  requestSnapshot.mockRejectedValue(new Error("signal failed"));
  readSnapshot.mockResolvedValue("last snapshot");
  await expect(collectVrrpSnapshot(metric, dependencies)).resolves.toBe("last snapshot");
  expect(readSnapshot).toHaveBeenCalledWith(metric, dependencies);
});
