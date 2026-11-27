import { expect, jest, test } from "@jest/globals";
import collectArp from "../../../../../src/backend/metrics/collect/router/arp.mjs";

test("collects IPv4 neighbor status from ip JSON", async () => {
  const run = jest.fn().mockResolvedValue({
    stdout: '[{"dst":"10.0.0.1","state":["REACHABLE"]}]',
  });
  await expect(collectArp({ run, timeoutMs: 1000 })).resolves.toMatchObject({
    totals: { neighbors: 1, reachable: 1 },
  });
  expect(run).toHaveBeenCalledWith("ip", ["-4", "-j", "neigh", "show"], { timeout: 1000 });
});
