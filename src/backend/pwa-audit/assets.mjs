export default async function inspectPwaAssets(page, manifest) {
  return page.evaluate(async (appManifest) => {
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
}
