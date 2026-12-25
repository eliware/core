import { expect, jest, test } from "@jest/globals";
import validateRepositoryConfiguration from "../../src/preflight/configuration.mjs";

test("delegates repository configuration validation with its options", () => {
  const validator = jest.fn().mockReturnValue({ lines: ["PASS"], errors: [] });
  const files = ["etc/example.conf"];
  const options = { readFile: jest.fn(), repositoryName: "@eliware/core" };

  expect(validateRepositoryConfiguration("/router", files, { ...options, validator })).toEqual({
    lines: ["PASS"],
    errors: [],
  });
  expect(validator).toHaveBeenCalledWith("/router", files, options);
});

test("uses the standard validator when no validator is supplied", () => {
  expect(validateRepositoryConfiguration("/router", []).lines).toEqual([
    "PASS Node.js configuration checks (0 files)",
  ]);
});
