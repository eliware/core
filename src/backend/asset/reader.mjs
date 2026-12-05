import { open, realpath, stat } from "node:fs/promises";
import assertAssetFileIdentity from "./file-identity.mjs";
import resolveAssetPathWithinRoot from "./path-policy.mjs";

export default async function readAsset(
  { assetRoot, assetPath },
  { openFile = open, resolvePath = realpath, statPath = stat },
) {
  let handle;
  try {
    const { realRoot, realTarget: realAsset } = await resolveAssetPathWithinRoot(
      assetRoot,
      assetPath,
      resolvePath,
    );
    handle = await openFile(realAsset, "r");
    const openedFile = await handle.stat();
    const [, , currentPath] = await Promise.all([
      resolveAssetPathWithinRoot(realRoot, assetPath, resolvePath),
      resolveAssetPathWithinRoot(realRoot, realAsset, resolvePath),
      statPath(realAsset),
    ]);
    assertAssetFileIdentity(openedFile, currentPath);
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
