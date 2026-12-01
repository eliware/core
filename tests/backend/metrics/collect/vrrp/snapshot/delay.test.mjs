import { expect, jest, test } from "@jest/globals";
import waitForVrrpSnapshot from "../../../../../../src/backend/metrics/collect/vrrp/snapshot/delay.mjs";

test("uses the supplied wait adapter with the configured delay", async () => {
  const wait = jest.fn().mockResolvedValue(undefined);
  await waitForVrrpSnapshot(25, wait);
  expect(wait).toHaveBeenCalledWith(25);
});

test("uses the timer adapter by default", async () => {
  await expect(waitForVrrpSnapshot(0)).resolves.toBeUndefined();
});
