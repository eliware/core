import { expect, test } from "@jest/globals";
import resolvePublicAsset from "../../../src/backend/routes/assets.mjs";

test.each([
  ["/styles.css", "styles.css", "text/css"],
  ["/manifest.webmanifest", "manifest.webmanifest", "application/manifest+json"],
  ["/service-worker.js", "service-worker.bundle", "text/javascript"],
  ["/icons/template.svg", "icons/template.svg", "image/svg+xml"],
  ["/icons/template-maskable.svg", "icons/template-maskable.svg", "image/svg+xml"],
  ["/icons/template-192.png", "icons/template-192.png", "image/png"],
  ["/icons/template-512.png", "icons/template-512.png", "image/png"],
  ["/icons/template-maskable-512.png", "icons/template-maskable-512.png", "image/png"],
  ["/screenshots/core-desktop.png", "screenshots/core-desktop.png", "image/png"],
  ["/screenshots/core-mobile.png", "screenshots/core-mobile.png", "image/png"],
])("resolves asset %s", (path, file, contentType) => {
  expect(resolvePublicAsset(path)).toEqual({ root: "public", file, contentType });
});

test("returns null for an unknown public asset", () => {
  expect(resolvePublicAsset("/unknown.svg")).toBeNull();
});
