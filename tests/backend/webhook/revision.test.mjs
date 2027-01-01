import { expect, test } from "@jest/globals";
import valid from "../../../src/backend/webhook/revision.mjs";
test.each([undefined, ["a".repeat(40)], "0".repeat(40), "HEAD", "--help", "a".repeat(39)])(
  "rejects invalid push targets %j",
  (value) => expect(valid(value)).toBe(false),
);
test("accepts a full GitHub commit", () => expect(valid("b".repeat(40))).toBe(true));
