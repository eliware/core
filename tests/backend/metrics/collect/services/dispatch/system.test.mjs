import { expect, test } from "@jest/globals";
import dispatchSystemMetric from "../../../../../../src/backend/metrics/collect/services/dispatch/system.mjs";

test("ignores metric types outside system collection", () => {
  expect(dispatchSystemMetric({ type: "dns-zones" }, {})).toBeUndefined();
});
