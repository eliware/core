import { expect, test } from "@jest/globals";
import validateApplicationOptions from "../../../../src/backend/config/application/options.mjs";

test("validates the remaining application options", () => {
  expect(
    validateApplicationOptions({
      githubBranch: "main",
      healthUnits: "core.service",
      workerId: "1",
      processId: "2",
    }),
  ).toMatchObject({
    githubBranch: "main",
    healthUnits: ["core.service"],
    snowflake: { workerId: 1, processId: 2 },
  });
});
