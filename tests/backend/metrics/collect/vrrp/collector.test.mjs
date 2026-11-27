import { expect, jest, test } from "@jest/globals";
import collectVrrpSnapshot from "../../../../../src/backend/metrics/collect/vrrp/collector.mjs";

test("reads the refreshed snapshot after a successful request", async () => {
  const request = jest.fn().mockResolvedValue(undefined);
  const read = jest.fn().mockResolvedValue("snapshot");
  await expect(collectVrrpSnapshot(request, read)).resolves.toBe("snapshot");
  expect(request).toHaveBeenCalledTimes(1);
  expect(read).toHaveBeenCalledTimes(1);
});

test("reads the last snapshot when refreshing fails", async () => {
  const request = jest.fn().mockRejectedValue(new Error("signal failed"));
  const read = jest.fn().mockResolvedValue("last snapshot");
  await expect(collectVrrpSnapshot(request, read)).resolves.toBe("last snapshot");
  expect(read).toHaveBeenCalledTimes(1);
});
