import { isAbsolute, relative, sep } from "node:path";

function assertAssetPathWithinRoot(root, target) {
  const path = relative(root, target);
  if (path === "" || path === ".." || path.startsWith(`..${sep}`) || isAbsolute(path)) {
    throw new RangeError("asset path must stay within its configured root");
  }
}

export default async function resolveAssetPathWithinRoot(root, target, resolvePath) {
  const [realRoot, realTarget] = await Promise.all([resolvePath(root), resolvePath(target)]);
  assertAssetPathWithinRoot(realRoot, realTarget);
  return { realRoot, realTarget };
}
