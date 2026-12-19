import { expect, test } from "@jest/globals";
import validatePeerToken from "../../../../src/backend/peer/access/token.mjs";

test("requires a long token without whitespace", () => {
  const token = "a".repeat(32);
  expect(validatePeerToken(token)).toBe(token);
  for (const invalid of [null, "", "short", "a".repeat(32) + "\n"])
    expect(() => validatePeerToken(invalid)).toThrow("Invalid Core peer token");
});
