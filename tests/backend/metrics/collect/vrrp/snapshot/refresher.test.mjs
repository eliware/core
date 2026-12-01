import { expect, jest, test } from "@jest/globals";
const requestSnapshot = jest.fn();
jest.unstable_mockModule(
  "../../../../../../src/backend/metrics/collect/vrrp/request-snapshot.mjs",
  () => ({ default: requestSnapshot }),
);
const { default: refreshVrrpSnapshot } =
  await import("../../../../../../src/backend/metrics/collect/vrrp/snapshot/refresher.mjs");

test("requests a fresh VRRP snapshot", async () => {
  const metric = { path: "/state" };
  const dependencies = { run: jest.fn() };
  requestSnapshot.mockResolvedValue(undefined);
  await expect(refreshVrrpSnapshot(metric, dependencies)).resolves.toBeUndefined();
  expect(requestSnapshot).toHaveBeenCalledWith(metric, dependencies);
});

test("keeps the last snapshot when refresh fails", async () => {
  requestSnapshot.mockRejectedValue(new Error("signal failed"));
  await expect(refreshVrrpSnapshot({}, {})).resolves.toBeUndefined();
});
