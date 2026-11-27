const publicAssets = {
  "/styles.css": ["styles.css", "text/css"],
  "/manifest.webmanifest": ["manifest.webmanifest", "application/manifest+json"],
  "/service-worker.js": ["service-worker.bundle", "text/javascript"],
  "/icons/template.svg": ["icons/template.svg", "image/svg+xml"],
  "/icons/template-maskable.svg": ["icons/template-maskable.svg", "image/svg+xml"],
  "/icons/template-192.png": ["icons/template-192.png", "image/png"],
  "/icons/template-512.png": ["icons/template-512.png", "image/png"],
  "/icons/template-maskable-512.png": ["icons/template-maskable-512.png", "image/png"],
  "/screenshots/core-desktop.png": ["screenshots/core-desktop.png", "image/png"],
  "/screenshots/core-mobile.png": ["screenshots/core-mobile.png", "image/png"],
};

export default function resolvePublicAsset(path) {
  const asset = publicAssets[path];
  if (!asset) return null;
  const [file, contentType, root = "public"] = asset;
  return { root, file, contentType };
}
