import { expect, test } from "@jest/globals";
import validateProfile from "../../src/preflight-config/profile-validator.mjs";

import getRequiredRouterFiles from "../../src/preflight-config/profile.mjs";

const files = getRequiredRouterFiles();

test("accepts a router profile with all required files", () => {
  expect(validateProfile(files, "@eliware/router-east")).toEqual([]);
});

test("reports missing paths for a router profile", () => {
  expect(validateProfile([], "@eliware/other")).toContain(
    "FAIL required router configuration is missing: etc/chrony.conf.",
  );
});

test("skips profile requirements without a package identity", () => {
  expect(validateProfile([], undefined)).toEqual([]);
});
