export default function inspectPwaManifest(manifest, assets) {
  return [
    {
      name: "Manifest has an install layout",
      passed:
        manifest?.display === "standalone" && Boolean(manifest.name) && Boolean(manifest.start_url),
    },
    {
      name: "Manifest images load",
      passed: assets.length > 0 && assets.every((asset) => asset.loads),
    },
    {
      name: "Manifest has install icons",
      passed:
        assets.some(
          (asset) => asset.sizes === "192x192" && asset.width === 192 && asset.height === 192,
        ) &&
        assets.some(
          (asset) => asset.sizes === "512x512" && asset.width === 512 && asset.height === 512,
        ),
    },
    {
      name: "Manifest has a maskable icon",
      passed: assets.some((asset) => asset.purpose?.includes("maskable") && asset.width === 512),
    },
    {
      name: "Manifest has desktop and mobile previews",
      passed:
        assets.some((asset) => asset.form_factor === "wide") &&
        assets.some((asset) => asset.form_factor === "narrow"),
    },
  ];
}
