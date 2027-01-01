import { test, expect } from "@jest/globals";
import fixture from "../../test-fixtures/credentials.mjs";
import replace from "../../src/sops/replace.mjs";
test("removes temporary files after an interrupted write", () => {
  const { fs, records } = fixture();
  fs.renameSync = () => {
    throw new Error();
  };
  expect(() => replace(fs, "/root/key", "synthetic")).toThrow();
  expect(records.size).toBe(2);
});
