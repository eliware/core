import { expect, test } from "@jest/globals";
import formatDeploymentMessage from "../../../../src/backend/deployment/notification/message.mjs";

test("formats the branch and commit count with escaped Markdown", () => {
  expect(formatDeploymentMessage("feature_*", 2)).toBe("Branch: **feature\\_\\***\nCommits: **2**");
});
