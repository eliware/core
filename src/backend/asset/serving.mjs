import { resolve } from "node:path";
import readAsset from "./reader.mjs";

export default async function readRouteAsset(
  route,
  { publicRoot, buildRoot, openFile, statPath, resolvePath },
) {
  if (route === null) return null;

  const roots = { public: publicRoot, build: buildRoot };
  const root = roots[route?.root];
  if (typeof root !== "string" || typeof route.file !== "string")
    throw new TypeError("asset route must include a configured root and file");

  const assetRoot = resolve(root);
  const assetPath = resolve(assetRoot, route.file);
  if (assetPath === assetRoot) return null;
  return readAsset({ assetRoot, assetPath }, { openFile, statPath, resolvePath });
}
