import { expect, test } from "@jest/globals";
import shouldNotifyHealthEvent from "../../../src/backend/health/notification-policy.mjs";

test.each([
  [{ event: "failed" }, { status: "unhealthy", event: "stopped" }, true],
  [{ event: "failed" }, { status: "healthy" }, true],
  [{ event: "failed" }, { status: "unhealthy" }, false],
  [{ event: "stopped" }, { status: "healthy" }, true],
  [{ event: "restarted" }, { status: "unhealthy" }, true],
  [{ event: "started" }, { status: "healthy" }, false],
])("applies health notification policy", (event, previous, expected) => {
  expect(shouldNotifyHealthEvent(event, previous)).toBe(expected);
});
