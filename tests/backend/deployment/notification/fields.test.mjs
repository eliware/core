import { expect, test } from "@jest/globals";
import createDeploymentFields from "../../../../src/backend/deployment/notification/fields.mjs";

test("assembles deployment field groups", () => {
  const fields = createDeploymentFields({
    runId: "123",
    targetBranch: "main",
    repository: { name: "eliware/core", url: "https://github.com/eliware/core" },
    commits: [],
    steps: [],
    presentation: {},
  });
  expect(fields.map(({ name }) => name)).toEqual([
    "Deployment ID",
    "Branch",
    "Repository",
    "Commits (0)",
    "Deployment steps",
  ]);
});
