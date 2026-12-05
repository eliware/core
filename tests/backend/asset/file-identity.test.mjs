import { expect, test } from "@jest/globals";
import assertAssetFileIdentity from "../../../src/backend/asset/file-identity.mjs";

test("accepts a file with the same device and inode", () => {
  expect(() => assertAssetFileIdentity({ dev: 1, ino: 2 }, { dev: 1, ino: 2 })).not.toThrow();
});

test.each([
  [
    { dev: 1, ino: 2 },
    { dev: 9, ino: 2 },
  ],
  [
    { dev: 1, ino: 2 },
    { dev: 1, ino: 10 },
  ],
])("rejects a changed file identity", (openedFile, currentPath) => {
  expect(() => assertAssetFileIdentity(openedFile, currentPath)).toThrow(
    "asset changed while it was being read",
  );
});
