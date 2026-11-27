import { open, realpath, stat } from "node:fs/promises";
import assertAssetPathWithinRoot from "./path-policy.mjs";

export default async function readAsset(
  { assetRoot, assetPath },
  { openFile = open, resolvePath = realpath, statPath = stat },
) {
  let handle;
  try {
    const [realRoot, realAsset] = await Promise.all([
      resolvePath(assetRoot),
      resolvePath(assetPath),
    ]);
    assertAssetPathWithinRoot(realRoot, realAsset);
    handle = await openFile(realAsset, "r");
    const openedFile = await handle.stat();
    const [currentAsset, currentRealAsset, currentPath] = await Promise.all([
      resolvePath(assetPath),
      resolvePath(realAsset),
      statPath(realAsset),
    ]);
    assertAssetPathWithinRoot(realRoot, currentAsset);
    assertAssetPathWithinRoot(realRoot, currentRealAsset);
    if (openedFile.dev !== currentPath.dev || openedFile.ino !== currentPath.ino)
      throw new Error("asset changed while it was being read");
    return await handle.readFile();
  } catch (error) {
    if (error?.code === "ENOENT" || error?.code === "ENOTDIR") return null;
    throw error;
  } finally {
    try {
      await handle?.close();
    } catch {
      // Close failures do not change the asset read result.
    }
  }
}
