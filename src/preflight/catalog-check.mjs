import validateRepositoryCatalog from "./catalog.mjs";
import parseConfigFile from "../config-parser.mjs";

export default function checkRepositoryCatalog(file, contents, repositoryFiles) {
  const parsed = parseConfigFile(file, contents);
  if (parsed.error) return { error: parsed.error, errors: [], lines: [], parsed: false };
  return {
    ...validateRepositoryCatalog(file, parsed.value, repositoryFiles),
    parsed: true,
  };
}
