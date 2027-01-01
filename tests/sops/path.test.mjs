import { test, expect } from "@jest/globals";
import fixture from "../../test-fixtures/credentials.mjs";
import check from "../../src/sops/path.mjs";
test("rejects links, missing identities and shared identities", () => {
  const { fs } = fixture();
  expect(() => check(fs, "/root/.bad", true)).toThrow();
  fs.lstatSync = () => ({
    uid: 0,
    mode: 0o644,
    nlink: 1,
    isDirectory: () => true,
    isFile: () => true,
  });
  expect(() => check(fs, "/a/b", true)).toThrow();
  fs.lstatSync = () => ({ isDirectory: () => false });
  expect(() => check(fs, "/a/b")).toThrow();
});
