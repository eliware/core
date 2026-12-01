import { afterEach, expect, jest, test } from "@jest/globals";
import inspectPwaAssets from "../../../src/backend/pwa-audit/assets.mjs";
import { restorePwaGlobals, setPwaGlobal } from "../../../test-fixtures/pwa-audit.mjs";

afterEach(restorePwaGlobals);

function createPage() {
  return { evaluate: (callback, value) => callback(value) };
}

test("returns no assets when the manifest is missing", async () => {
  await expect(inspectPwaAssets(createPage(), null)).resolves.toEqual([]);
});

test("checks asset responses and reads image dimensions", async () => {
  setPwaGlobal(
    "fetch",
    jest.fn(async (url) => {
      if (url === "/failed") return { ok: false };
      return { ok: true, blob: async () => "image blob" };
    }),
  );
  setPwaGlobal("createImageBitmap", jest.fn().mockResolvedValue({ width: 64, height: 48 }));
  const manifest = {
    icons: [null, {}, { src: "/failed", sizes: "32x32" }, { src: "/any", sizes: "any" }],
    screenshots: [{ src: "/image", sizes: "64x48" }],
  };

  await expect(inspectPwaAssets(createPage(), manifest)).resolves.toEqual([
    { src: "/failed", sizes: "32x32", loads: false },
    { src: "/any", sizes: "any", loads: true },
    { src: "/image", sizes: "64x48", loads: true, width: 64, height: 48 },
  ]);
});

test("treats non-array asset groups as empty", async () => {
  await expect(inspectPwaAssets(createPage(), { icons: {}, screenshots: null })).resolves.toEqual(
    [],
  );
});
