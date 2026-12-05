import { expect, jest, test } from "@jest/globals";
import collectRouterMetric from "../../../../src/backend/metrics/collect/router.mjs";

test("passes the configured timeout to router command collection", async () => {
  const run = jest.fn().mockResolvedValue({ stdout: "[]" });
  await expect(
    collectRouterMetric({ type: "routes" }, { run, timeoutMs: 2500 }),
  ).resolves.toMatchObject({
    routes: [],
  });
  expect(run).toHaveBeenCalledWith("ip", ["-j", "route", "show", "table", "all"], {
    timeout: 2500,
  });
});
