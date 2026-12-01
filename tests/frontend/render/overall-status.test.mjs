import { expect, test } from "@jest/globals";
import getOverallStatus from "../../../src/frontend/render/overall-status.mjs";

test.each([
  [{ status: "healthy" }, [{ status: "unhealthy" }], "unhealthy"],
  [{ status: "unhealthy" }, [], "unhealthy"],
  [{ status: "healthy" }, [{ status: "unavailable" }], "unavailable"],
  [{ status: "healthy" }, [{ status: "unknown" }], "unknown"],
  [{ status: "healthy" }, [], "healthy"],
  [{ status: "unconfigured" }, [{ status: "healthy" }], "healthy"],
  [{ status: "unconfigured" }, [], "unconfigured"],
])("calculates the aggregate status for %s and %s", (health, metrics, expected) => {
  expect(getOverallStatus(health, metrics)).toBe(expected);
});

test("uses an empty metric list when no metrics are supplied", () => {
  expect(getOverallStatus({ status: "healthy" })).toBe("healthy");
});
