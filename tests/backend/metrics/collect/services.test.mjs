import { expect, jest, test } from "@jest/globals";
import collectServiceMetric from "../../../../src/backend/metrics/collect/services.mjs";

test("rejects unsupported service metric types", async () => {
  await expect(collectServiceMetric({ type: "unknown" })).rejects.toThrow(
    "Unsupported service metric type",
  );
});

test("wires the service timeout and command runner into NTP collection", async () => {
  const run = jest.fn().mockResolvedValue({ stdout: "Leap status : Normal\nStratum : 3\n" });
  const result = await collectServiceMetric({ type: "ntp" }, { run });
  expect(result).toMatchObject({ synchronized: true, stratum: 3 });
  expect(run).toHaveBeenCalledWith("chronyc", ["-n", "tracking"], {
    timeout: 10_000,
  });
});
