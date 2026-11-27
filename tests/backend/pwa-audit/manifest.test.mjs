import { expect, test } from "@jest/globals";
import inspectPwaManifest from "../../../src/backend/pwa-audit/manifest.mjs";

test("reports a complete install manifest", () => {
  const manifest = { display: "standalone", name: "Core", start_url: "/" };
  const assets = [
    { loads: true, sizes: "192x192", width: 192, height: 192 },
    { loads: true, sizes: "512x512", width: 512, height: 512, purpose: "any maskable" },
    { loads: true, form_factor: "wide" },
    { loads: true, form_factor: "narrow" },
  ];

  expect(inspectPwaManifest(manifest, assets).every(({ passed }) => passed)).toBe(true);
});

test("reports missing layout and asset requirements", () => {
  expect(inspectPwaManifest(null, []).map(({ passed }) => passed)).toEqual([
    false,
    false,
    false,
    false,
    false,
  ]);
});
