import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import assertPathWithin from "./path-policy.mjs";
import resolveRepositoryFile from "./resolve-repository-file.mjs";

export default function readRepositoryFile(root, file, readFile = readFileSync, realPath) {
  const rootPath = resolve(root);
  const filePath = resolve(rootPath, file);
  assertPathWithin(rootPath, filePath);
  resolveRepositoryFile(rootPath, file, realPath);
  return readFile(filePath, "utf8");
}
