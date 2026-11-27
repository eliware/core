import { expect, jest, test } from "@jest/globals";
import collectRoutes from "../../../../../src/backend/metrics/collect/router/routes.mjs";

test("collects route status from ip JSON", async () => {
  const run = jest.fn().mockResolvedValue({ stdout: '[{"dst":"default","gateway":"10.0.0.1"}]' });
  await expect(collectRoutes({ run, timeoutMs: 1000 })).resolves.toMatchObject({
    totals: { routes: 1, defaultRoutes: 1 },
  });
  expect(run).toHaveBeenCalledWith("ip", ["-j", "route", "show", "table", "all"], {
    timeout: 1000,
  });
});
