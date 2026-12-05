import inspectPwaManifest from "./pwa-audit/manifest.mjs";
import inspectPwaAssets from "./pwa-audit/assets.mjs";
import recordPwaAuditCheck from "./pwa-audit/checks.mjs";

export default async function runPwaAudit(browser, baseUrl) {
  const checks = [];
  try {
    const page = await browser.newPage();
    const response = await page.goto(baseUrl.href, { waitUntil: "networkidle0" });
    recordPwaAuditCheck(checks, "App page loads", response?.ok() === true);
    const manifest = await page.evaluate(async () => {
      const link = document.querySelector('link[rel="manifest"]');
      if (!link) return null;
      const response = await fetch(link.href);
      return response.ok ? response.json() : null;
    });
    recordPwaAuditCheck(checks, "Manifest loads", Boolean(manifest));
    const manifestAssets = await inspectPwaAssets(page, manifest);
    for (const check of inspectPwaManifest(manifest, manifestAssets))
      recordPwaAuditCheck(checks, check.name, check.passed);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload({ waitUntil: "networkidle0" });
    const controlled = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
    recordPwaAuditCheck(checks, "Offline worker controls the app", controlled);
    await page.setOfflineMode(true);
    const offlineResponse = await page.reload({ waitUntil: "domcontentloaded" });
    recordPwaAuditCheck(
      checks,
      "App shell loads offline",
      offlineResponse?.ok() === true && (await page.title()).length > 0,
    );
  } catch (error) {
    recordPwaAuditCheck(checks, "PWA audit run", false, error.message);
  }
  return checks;
}
