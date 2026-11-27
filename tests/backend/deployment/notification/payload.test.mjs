import { expect, test } from "@jest/globals";
import normalizeDeploymentPayload from "../../../../src/backend/deployment/notification/payload.mjs";

test("normalizes branch, repository, commits, and actor details", () => {
  expect(
    normalizeDeploymentPayload({
      branch: "main",
      githubPayload: {
        ref: "refs/heads/feature/network",
        repository: { full_name: "eliware/core" },
        compare: "https://github.com/eliware/core/compare/before...after",
        commits: [{}],
        pusher: { name: "@everyone" },
      },
    }),
  ).toEqual({
    commits: [{}],
    repository: { name: "eliware/core", url: "https://github.com/eliware/core" },
    compareUrl: "https://github.com/eliware/core/compare/before...after",
    targetBranch: "feature/network",
    author: { name: "@\u200beveryone", url: "https://github.com/eliware/core" },
  });
});

test("uses configured branch and empty metadata defaults", () => {
  expect(normalizeDeploymentPayload({ branch: "release", githubPayload: {} })).toEqual({
    commits: [],
    repository: null,
    compareUrl: undefined,
    targetBranch: "release",
    author: undefined,
  });
});

test("uses default arguments when no GitHub details are provided", () => {
  expect(normalizeDeploymentPayload()).toMatchObject({
    commits: [],
    repository: null,
    targetBranch: "main",
    author: undefined,
  });
});
