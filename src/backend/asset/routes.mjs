import createAssetMethodHandler from "./method-handler.mjs";
import createAssetRequestHandler from "./request-handler.mjs";

const assetRoutes = [
  "/",
  "/client.js",
  "/styles.css",
  "/manifest.webmanifest",
  "/service-worker.js",
  "/icons/template.svg",
  "/icons/template-maskable.svg",
  "/icons/template-192.png",
  "/icons/template-512.png",
  "/icons/template-maskable-512.png",
  "/screenshots/core-desktop.png",
  "/screenshots/core-mobile.png",
];

export default function registerAssetRoutes(server, options) {
  const handler = createAssetMethodHandler(createAssetRequestHandler(options));
  for (const route of assetRoutes) server.all(route, handler);
}
