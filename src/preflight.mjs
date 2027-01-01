import guard from "./sops/guard.mjs";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import listRepositoryFiles from "./repo-files.mjs";
import parseConfigFile from "./config-parser.mjs";
import validateRepositoryConfiguration from "./preflight/configuration.mjs";
import checkPackageMetadata from "./preflight/package/metadata-check.mjs";
import isParseableConfig from "./preflight/config-files.mjs";
import checkRepositoryCatalog from "./preflight/catalog-check.mjs";
import checkJavaScriptSyntax from "./preflight/javascript-syntax.mjs";
import checkShellSyntax from "./preflight/shell-syntax.mjs";
import checkRepositoryFormatting from "./preflight/format-check.mjs";

export default async function preflight(
  root,
  {
    collectFiles = listRepositoryFiles,
    readFile = readFileSync,
    run = spawnSync,
    nodePath = process.execPath,
    configValidator,
  } = {},
) {
  const lines = [];
  const errors = [];
  const inventory = collectFiles(root);
  if (inventory.error) return { ok: false, lines: [`FAIL ${inventory.error}`] };

  let packageJson;
  const supported = [];
  for (const file of inventory.files) {
    if (
      file.startsWith("secrets/") ||
      file.endsWith(".sops.json") ||
      /(?:^|\/)(?:\.env|\.ssh|id_rsa|id_ed25519|identity\.txt|kea-api-password)|\.(?:age|key|psk)$/u.test(
        file,
      )
    ) {
      try {
        guard(file, readFile(resolve(root, file), "utf8"));
      } catch {
        errors.push("FAIL invalid credential file.");
      }
      continue;
    }
    if (!isParseableConfig(file)) continue;
    try {
      const contents = readFile(resolve(root, file), "utf8");
      const result =
        file === "core-catalog.yaml"
          ? checkRepositoryCatalog(file, contents, inventory.files)
          : parseConfigFile(file, contents);
      if (result.error) errors.push(`FAIL ${file}: ${result.error}.`);
      else {
        supported.push(file);
        if (file === "core-catalog.yaml") {
          lines.push(...result.lines);
          errors.push(...result.errors);
        }
      }
      if (file === "package.json" && !result.error) packageJson = result.value;
    } catch {
      errors.push(`FAIL ${file}: could not read or parse the file.`);
    }
  }

  errors.push(...checkPackageMetadata(packageJson, inventory.files, root, readFile));

  const format = checkRepositoryFormatting(root, { run });
  if (!format.ok) errors.push("FAIL repository formatting check.");
  else lines.push("PASS repository formatting");

  const javascript = checkJavaScriptSyntax(root, inventory.files, { run, nodePath });
  const shell = checkShellSyntax(root, inventory.files, { run, readFile });
  errors.push(...javascript.errors, ...shell.errors);

  const configuration = validateRepositoryConfiguration(root, inventory.files, {
    validator: configValidator,
    readFile,
    repositoryName: packageJson?.name,
  });
  lines.push(...configuration.lines);
  errors.push(...configuration.errors);
  if (javascript.count > 0) lines.push(`PASS JavaScript syntax (${javascript.count} files)`);
  if (shell.count > 0) lines.push(`PASS Bash syntax (${shell.count} files)`);
  if (supported.length > 0)
    lines.push(`PASS parsed JSON, JSONC, and YAML (${supported.length} files)`);
  lines.push(...errors);
  return { ok: errors.length === 0, lines };
}
