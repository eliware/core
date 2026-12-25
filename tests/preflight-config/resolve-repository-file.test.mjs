import { expect, jest, test } from "@jest/globals";
import { resolve } from "node:path";
import resolveRepositoryFile from "../../src/preflight-config/resolve-repository-file.mjs";

test("resolves every path segment inside the real repository root", () => {
  const root = resolve("/router");
  const realPath = jest.fn((path) => path);

  expect(resolveRepositoryFile(root, "etc/named.conf", realPath)).toBeUndefined();
  expect(realPath.mock.calls).toEqual([
    [root],
    [resolve(root, "etc")],
    [resolve(root, "etc/named.conf")],
  ]);
});

test("allows a missing file after checking its existing parent", () => {
  const root = resolve("/router");
  const missingPath = resolve(root, "etc/named.conf");
  const realPath = (path) => {
    if (path === missingPath) throw Object.assign(new Error("missing"), { code: "ENOENT" });
    return path;
  };

  expect(resolveRepositoryFile(root, "etc/named.conf", realPath)).toBeUndefined();
});

test("allows a missing repository root", () => {
  const error = Object.assign(new Error("missing"), { code: "ENOENT" });
  expect(
    resolveRepositoryFile("/missing", "etc/named.conf", () => {
      throw error;
    }),
  ).toBeUndefined();
});
