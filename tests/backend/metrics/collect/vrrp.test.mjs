import { expect, jest, test } from "@jest/globals";
import collectVrrp from "../../../../src/backend/metrics/collect/vrrp.mjs";

test("rejects invalid Keepalived snapshot data", async () => {
  const run = jest.fn();
  await expect(
    collectVrrp({ path: "/state" }, { readFile: async () => "not json", run }),
  ).rejects.toThrow();
  expect(run).not.toHaveBeenCalled();
});
