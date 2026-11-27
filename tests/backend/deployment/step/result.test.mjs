import { expect, test } from "@jest/globals";
import recordDeploymentStep from "../../../../src/backend/deployment/step/result.mjs";

test("records a passed deployment step", () => {
  const steps = [];
  expect(recordDeploymentStep(steps, "npm test")).toBeUndefined();
  expect(steps).toEqual([{ name: "npm test", status: "passed" }]);
});

test("records a failed step and formats its error", () => {
  const steps = [];
  const error = recordDeploymentStep(steps, "npm test", new Error("failure"));
  expect(error).toMatchObject({ message: "npm test failed.", stepName: "npm test" });
  expect(error.cause.message).toBe("failure");
  expect(steps).toEqual([{ name: "npm test", status: "failed", detail: "failure" }]);
});

test("records null command errors as failures", () => {
  const steps = [];
  expect(recordDeploymentStep(steps, "npm ci", null)).toMatchObject({
    message: "npm ci failed.",
    cause: null,
    stepName: "npm ci",
  });
  expect(steps).toEqual([{ name: "npm ci", status: "failed", detail: "null" }]);
});
