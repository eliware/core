import { expect, test } from "@jest/globals";
import createDeploymentStatusPresentation from "../../../../src/backend/deployment/notification/status-presentation.mjs";

test("presents successful deployments in green", () => {
  expect(createDeploymentStatusPresentation({ status: "succeeded" })).toEqual({
    succeeded: true,
    title: "✅ Core deployment succeeded",
    color: 0x00ff00,
    failure: undefined,
  });
});

test("presents failures with an escaped failure field", () => {
  expect(
    createDeploymentStatusPresentation({ status: "failed", failedStep: "npm test", error: "bad" }),
  ).toEqual({
    succeeded: false,
    title: "❌ Core deployment failed",
    color: 0xff0000,
    failure: { name: "Failure", value: "Failed at npm test.\nbad" },
  });
});

test("omits failure details when a failure has no step or error", () => {
  expect(createDeploymentStatusPresentation({ status: "failed" }).failure).toBeUndefined();
});
