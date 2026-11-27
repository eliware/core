import { expect, test } from "@jest/globals";
import timeoutMs from "../../../../../src/backend/metrics/collect/services/timeout.mjs";

test("sets the service metric command timeout", () => {
  expect(timeoutMs).toBe(10_000);
});
