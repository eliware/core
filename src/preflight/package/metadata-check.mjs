import validatePackageMetadata from "./metadata.mjs";

export default function checkPackageMetadata(packageJson, files, root, readFile) {
  return validatePackageMetadata(packageJson, files, root, readFile);
}
