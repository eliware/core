import inspectPwaManifest from "./pwa-audit/manifest.mjs";

export default async function runPwaAudit(browser, baseUrl) {
  const checks = [];
  const record = (name, passed, detail = "") => checks.push({ name, passed, detail });
  try {
    const page = await browser.newPage();
    const response = await page.goto(baseUrl.href, { waitUntil: "networkidle0" });
    record("App page loads", response?.ok() === true);
    const manifest = await page.evaluate(async () => {
      const link = document.querySelector('link[rel="manifest"]');
      if (!link) return null;
      const response = await fetch(link.href);
      return response.ok ? response.json() : null;
    });
    record("Manifest loads", Boolean(manifest));
    const manifestAssets = await page.evaluate(async (appManifest) => {
      if (!appManifest) return [];
      const icons = Array.isArray(appManifest.icons) ? appManifest.icons : [];
      const screenshots = Array.isArray(appManifest.screenshots) ? appManifest.screenshots : [];
      const assets = [...icons, ...screenshots].filter(
        (asset) => asset && typeof asset.src === "string",
      );
      return Promise.all(
        assets.map(async (asset) => {
          const response = await fetch(asset.src);
          if (!response.ok) return { ...asset, loads: false };
          if (!asset.sizes || asset.sizes === "any") return { ...asset, loads: true };
          const image = await createImageBitmap(await response.blob());
          return { ...asset, loads: true, width: image.width, height: image.height };
        }),
      );
    }, manifest);
    for (const check of inspectPwaManifest(manifest, manifestAssets))
      record(check.name, check.passed);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload({ waitUntil: "networkidle0" });
    const controlled = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
    record("Offline worker controls the app", controlled);
    await page.setOfflineMode(true);
    const offlineResponse = await page.reload({ waitUntil: "domcontentloaded" });
    record(
      "App shell loads offline",
      offlineResponse?.ok() === true && (await page.title()).length > 0,
    );
  } catch (error) {
    record("PWA audit run", false, error.message);
  }
  return checks;
}
