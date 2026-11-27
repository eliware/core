import readRepositoryFile from "../../../preflight-config/read-repository-file.mjs";
import resolveNamedReference from "./path.mjs";

const systemManagedIncludes = new Set([
  "/etc/crypto-policies/back-ends/bind.config",
  "/etc/named.root.key",
]);

export default function validateNamedReferences(file, text, files, root, readFile, realPath) {
  const errors = [];
  for (const match of text.matchAll(/\b(file|include)\s+"([^"]+)"\s*;/giu)) {
    const [, directive, reference] = match;
    if (directive.toLowerCase() === "include" && systemManagedIncludes.has(reference)) continue;
    const local = resolveNamedReference(directive.toLowerCase(), reference);
    if (local && !files.includes(local))
      errors.push(`FAIL ${file}: referenced ${local} file is missing.`);
    else if (local) {
      try {
        readRepositoryFile(root, local, readFile, realPath);
      } catch {
        errors.push(`FAIL ${file}: referenced ${local} file cannot be read.`);
      }
    }
  }
  return errors;
}
