import { expect, jest, test } from "@jest/globals";
const refreshSnapshot = jest.fn();
jest.unstable_mockModule(
  "../../../../../src/backend/metrics/collect/vrrp/request-snapshot.mjs",
  () => ({
    default: refreshSnapshot,
  }),
);
const defaultReadFile = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({ readFile: defaultReadFile }));
const { default: collectVrrpSnapshot } =
  await import("../../../../../src/backend/metrics/collect/vrrp/collector.mjs");

test("requests then reads the VRRP snapshot", async () => {
  const metric = { type: "vrrp", path: "/state" };
  const dependencies = { readFile: jest.fn() };
  refreshSnapshot.mockResolvedValue(undefined);
  dependencies.readFile.mockResolvedValue("snapshot");
  await expect(collectVrrpSnapshot(metric, dependencies)).resolves.toBe("snapshot");
  expect(refreshSnapshot).toHaveBeenCalledWith(metric, dependencies);
  expect(dependencies.readFile).toHaveBeenCalledWith("/state", "utf8");
});

test("reads the default snapshot path when refresh fails", async () => {
  refreshSnapshot.mockRejectedValue(new Error("signal failed"));
  defaultReadFile.mockResolvedValue("saved snapshot");
  await expect(collectVrrpSnapshot({}, {})).resolves.toBe("saved snapshot");
  expect(defaultReadFile).toHaveBeenCalledWith("/tmp/keepalived.json", "utf8");
});

test("reads a configured snapshot path with the injected reader", async () => {
  refreshSnapshot.mockResolvedValue(undefined);
  const readFile = jest.fn().mockResolvedValue("custom state");
  await expect(collectVrrpSnapshot({ path: "/run/keepalived.json" }, { readFile })).resolves.toBe(
    "custom state",
  );
  expect(readFile).toHaveBeenCalledWith("/run/keepalived.json", "utf8");
});
