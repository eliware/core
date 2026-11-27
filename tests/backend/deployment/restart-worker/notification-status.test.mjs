import { expect, test } from "@jest/globals";
import createNotificationStatusAdapter from "../../../../src/backend/deployment/restart-worker/notification-status.mjs";

test("reads and updates deployment notification status", () => {
  const deploymentStatus = { status: "failed" };
  const adapter = createNotificationStatusAdapter(deploymentStatus);
  expect(adapter.get()).toBe(deploymentStatus);
  expect(adapter.update({ notificationError: "Discord notification failed." })).toBe(
    deploymentStatus,
  );
  expect(deploymentStatus).toEqual({
    status: "failed",
    notificationError: "Discord notification failed.",
  });
});
