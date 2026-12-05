import { expect, test } from "@jest/globals";
import { resolve } from "node:path";
import resolveAssetPathWithinRoot from "../../../src/backend/asset/path-policy.mjs";

const resolvePath = (root, target) => async (path) => {
  if (path === root) return root;
  if (path === target) return target;
  return resolve(path);
};

test("accepts files inside an asset root", async () => {
  const root = resolve("public");
  const target = resolve(root, "index.html");
  await expect(
    resolveAssetPathWithinRoot(root, target, resolvePath(root, target)),
  ).resolves.toEqual({
    realRoot: root,
    realTarget: target,
  });
});

test.each(["..", "../private/secret.txt"])(
  "rejects paths outside an asset root: %s",
  async (path) => {
    const root = resolve("public");
    const target = resolve(root, path);
    await expect(
      resolveAssetPathWithinRoot(root, target, resolvePath(root, target)),
    ).rejects.toThrow("asset path must stay within its configured root");
  },
);

test("rejects the root directory and a resolved symlink outside the root", async () => {
  const root = resolve("public");
  await expect(resolveAssetPathWithinRoot(root, root, resolvePath(root, root))).rejects.toThrow(
    "asset path must stay within its configured root",
  );
  const target = resolve("private/secret.txt");
  await expect(resolveAssetPathWithinRoot(root, target, resolvePath(root, target))).rejects.toThrow(
    "asset path must stay within its configured root",
  );
});
