import { expect, jest, test } from "@jest/globals";
import collectInterfaces from "../../../../../src/backend/metrics/collect/router/interfaces.mjs";

test("collects interface status from ip JSON", async () => {
  const run = jest.fn().mockResolvedValue({
    stdout: '[{"ifname":"eth0","operstate":"UP","addr_info":[]}]',
  });
  await expect(collectInterfaces({ run, timeoutMs: 1000 })).resolves.toMatchObject({
    totals: { interfaces: 1, up: 1 },
  });
  expect(run).toHaveBeenCalledWith("ip", ["-j", "-s", "address", "show"], { timeout: 1000 });
});
