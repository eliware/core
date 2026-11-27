import { expect, test } from "@jest/globals";
import collectServiceMetric from "../../../../src/backend/metrics/collect/services.mjs";

test("rejects unsupported service metric types", async () => {
  await expect(collectServiceMetric({ type: "unknown" })).rejects.toThrow(
    "Unsupported service metric type",
  );
});
