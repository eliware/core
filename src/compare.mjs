import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import listRepositoryFiles from "./repo-files.mjs";
import compareInventories from "./pair/inventory.mjs";
import comparePairContent from "./pair/content.mjs";
import validatePair from "./pair/rules.mjs";
import loadRepository from "./pair/repository.mjs";
import formatPairReport from "./pair/report.mjs";

export default function compareRepositories(
  root,
  partnerPath,
  { collectFiles = listRepositoryFiles, readFile = readFileSync } = {},
) {
  const partnerRoot = resolve(root, partnerPath);
  if (resolve(root) === partnerRoot)
    return { ok: false, lines: ["FAIL Partner repo must be a different directory."] };
  const localInventory = collectFiles(root);
  const partnerInventory = collectFiles(partnerRoot);
  if (localInventory.error)
    return { ok: false, lines: [`FAIL This repo: ${localInventory.error}`] };
  if (partnerInventory.error)
    return { ok: false, lines: [`FAIL Partner repo: ${partnerInventory.error}`] };

  const local = loadRepository(root, localInventory.files, readFile);
  const partner = loadRepository(partnerRoot, partnerInventory.files, readFile);
  if (local.error || partner.error) {
    return { ok: false, lines: [`FAIL ${local.error ?? partner.error}`] };
  }
  const names = [local.name, partner.name];
  const localFiles = local.files;
  const partnerFiles = partner.files;
  const inventory = compareInventories(localFiles, partnerFiles);
  const errors = [...inventory.errors];

  const pair = validatePair(names[0], names[1], localFiles, partnerFiles);
  errors.push(...pair.errors);
  if (!pair.nodes || pair.errors.length > 0)
    return formatPairReport({
      errors,
      matchingPaths: inventory.matchingPaths,
      variants: [],
      pairValid: false,
    });
  const content = comparePairContent(
    inventory.matchingPaths,
    localFiles,
    partnerFiles,
    pair.nodes?.get(names[0]),
    pair.nodes?.get(names[1]),
    names[0],
    names[1],
  );
  errors.push(...content.errors);

  return formatPairReport({
    errors,
    matchingPaths: inventory.matchingPaths,
    variants: content.variants,
    pairValid: Boolean(pair.nodes),
  });
}
