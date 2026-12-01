import { expect, test } from "@jest/globals";
import collectRouterMetric from "../../../../src/backend/metrics/collect/router.mjs";

test("rejects unknown router metrics", async () => {
  await expect(collectRouterMetric({ type: "unknown" })).rejects.toThrow("Unsupported metric type");
});
