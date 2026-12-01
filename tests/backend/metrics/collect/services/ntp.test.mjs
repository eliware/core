import { expect, jest, test } from "@jest/globals";
import collectServiceMetric from "../../../../../src/backend/metrics/collect/services.mjs";

test("runs chrony tracking with the default timeout and parses its output", async () => {
  const run = jest.fn().mockResolvedValue({ stdout: "Leap status : Normal\nStratum : 3\n" });
  await expect(collectServiceMetric({ type: "ntp" }, { run })).resolves.toMatchObject({
    synchronized: true,
    stratum: 3,
  });
  expect(run).toHaveBeenCalledWith("chronyc", ["-n", "tracking"], { timeout: 10_000 });
});
