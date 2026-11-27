import { expect, jest, test } from "@jest/globals";
import { resolve } from "node:path";

const defaultHandle = {
  stat: jest.fn().mockResolvedValue({ dev: 1, ino: 2 }),
  readFile: jest.fn().mockResolvedValue(Buffer.from("asset")),
  close: jest.fn().mockResolvedValue(undefined),
};
const defaultOpen = jest.fn().mockResolvedValue(defaultHandle);
const defaultRealpath = jest.fn();
const defaultStat = jest.fn().mockResolvedValue({ dev: 1, ino: 2 });
jest.unstable_mockModule("node:fs/promises", () => ({
  open: defaultOpen,
  realpath: defaultRealpath,
  stat: defaultStat,
}));
const { default: readAsset } = await import("../../../src/backend/asset/reader.mjs");

const assetRoot = resolve("public");
const assetPath = resolve(assetRoot, "index.html");
const resolveAssetPath = (file) => Promise.resolve(file === assetRoot ? assetRoot : assetPath);

test("reads a checked asset with default and injected filesystem helpers", async () => {
  defaultRealpath.mockImplementation(resolveAssetPath);
  await expect(readAsset({ assetRoot, assetPath }, {})).resolves.toBeInstanceOf(Buffer);
  expect(defaultOpen).toHaveBeenCalledWith(assetPath, "r");
  expect(defaultRealpath).toHaveBeenCalledWith(assetPath);
  expect(defaultStat).toHaveBeenCalledWith(assetPath);
  expect(defaultHandle.close).toHaveBeenCalledTimes(1);

  const handle = createHandle();
  const openFile = jest.fn().mockResolvedValue(handle);
  await expect(
    readAsset(
      { assetRoot, assetPath },
      {
        openFile,
        resolvePath: resolveAssetPath,
        statPath: jest.fn().mockResolvedValue({ dev: 1, ino: 2 }),
      },
    ),
  ).resolves.toBe("asset");
  expect(openFile).toHaveBeenCalledWith(assetPath, "r");
  expect(handle.close).toHaveBeenCalledTimes(1);
});

function createHandle(content = "asset") {
  return {
    stat: jest.fn().mockResolvedValue({ dev: 1, ino: 2 }),
    readFile: jest.fn().mockResolvedValue(content),
    close: jest.fn().mockResolvedValue(undefined),
  };
}

test("returns asset content when closing the handle fails", async () => {
  const handle = createHandle();
  handle.close.mockRejectedValue(new Error("close failed"));

  await expect(
    readAsset(
      { assetRoot, assetPath },
      {
        openFile: jest.fn().mockResolvedValue(handle),
        resolvePath: resolveAssetPath,
        statPath: jest.fn().mockResolvedValue({ dev: 1, ino: 2 }),
      },
    ),
  ).resolves.toBe("asset");
});

test("returns a missing result when the file does not exist", async () => {
  const error = Object.assign(new Error("missing"), { code: "ENOENT" });

  await expect(
    readAsset(
      { assetRoot, assetPath },
      { openFile: jest.fn().mockRejectedValue(error), resolvePath: resolveAssetPath },
    ),
  ).resolves.toBeNull();
});

test("propagates filesystem errors other than missing files", async () => {
  const error = Object.assign(new Error("permission denied"), { code: "EACCES" });

  await expect(
    readAsset(
      { assetRoot, assetPath },
      { openFile: jest.fn().mockRejectedValue(error), resolvePath: resolveAssetPath },
    ),
  ).rejects.toBe(error);
});

test("rejects a file handle that does not match the checked path", async () => {
  const handle = createHandle();

  await expect(
    readAsset(
      { assetRoot, assetPath },
      {
        openFile: jest.fn().mockResolvedValue(handle),
        resolvePath: resolveAssetPath,
        statPath: jest.fn().mockResolvedValue({ dev: 9, ino: 10 }),
      },
    ),
  ).rejects.toThrow("asset changed while it was being read");
  expect(handle.readFile).not.toHaveBeenCalled();
  expect(handle.close).toHaveBeenCalledTimes(1);
});

test("rejects a real asset path that changes outside its root after opening", async () => {
  const handle = createHandle();
  const aliasPath = resolve(assetRoot, "alias.html");
  let assetResolutions = 0;
  const resolvePath = jest.fn((path) => {
    if (path === assetRoot) return Promise.resolve(assetRoot);
    if (path === aliasPath && ++assetResolutions === 2)
      return Promise.resolve(resolve("private", "secret"));
    return Promise.resolve(assetPath);
  });

  await expect(
    readAsset(
      { assetRoot, assetPath: aliasPath },
      {
        openFile: jest.fn().mockResolvedValue(handle),
        resolvePath,
        statPath: jest.fn().mockResolvedValue({ dev: 1, ino: 2 }),
      },
    ),
  ).rejects.toThrow("asset path must stay within its configured root");
  expect(handle.readFile).not.toHaveBeenCalled();
  expect(handle.close).toHaveBeenCalledTimes(1);
});

test("closes the file handle when reading fails", async () => {
  const error = new Error("read failed");
  const handle = createHandle();
  handle.readFile.mockRejectedValue(error);

  await expect(
    readAsset(
      { assetRoot, assetPath },
      {
        openFile: jest.fn().mockResolvedValue(handle),
        resolvePath: resolveAssetPath,
        statPath: jest.fn().mockResolvedValue({ dev: 1, ino: 2 }),
      },
    ),
  ).rejects.toBe(error);
  expect(handle.close).toHaveBeenCalledTimes(1);
});
