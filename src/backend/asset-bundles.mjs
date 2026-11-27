import { resolve } from "node:path";

const bundles = [
  ["client.js", "client.bundle"],
  ["service-worker.js", "service-worker.bundle"],
];

export default async function copyWebAssets(packageRoot, copyFile) {
  await Promise.all(
    bundles.map(([source, target]) =>
      copyFile(resolve(packageRoot, "dist", source), resolve(packageRoot, "public", target)),
    ),
  );
}
