import { expect, jest, test } from "@jest/globals";
import { resolve } from "node:path";
import copyWebAssets from "../../src/backend/asset-bundles.mjs";

test("copies each generated browser bundle to its public asset path", async () => {
  const copyFile = jest.fn().mockResolvedValue(undefined);
  await copyWebAssets("/package", copyFile);
  expect(copyFile.mock.calls).toEqual([
    [resolve("/package/dist/client.js"), resolve("/package/public/client.bundle")],
    [resolve("/package/dist/service-worker.js"), resolve("/package/public/service-worker.bundle")],
  ]);
});
