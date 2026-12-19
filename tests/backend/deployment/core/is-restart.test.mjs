import { expect, test } from "@jest/globals";
import isCoreRestart from "../../../../src/backend/deployment/core/is-restart.mjs";

test("matches only a restart of the configured Core unit", () => {
  expect(isCoreRestart({ operation: "restart", unit: "core.service" }, "core.service")).toBe(true);
  expect(isCoreRestart({ operation: "reload", unit: "core.service" }, "core.service")).toBe(false);
  expect(isCoreRestart({ operation: "restart", unit: "other.service" }, "core.service")).toBe(
    false,
  );
});
