import normalizePairFile from "./normalize.mjs";

export default function comparePairContent(
  paths,
  localFiles,
  partnerFiles,
  localNode,
  partnerNode,
) {
  const errors = [];
  const variants = [];
  for (const file of paths) {
    const local = localFiles.get(file);
    const partner = partnerFiles.get(file);
    const normalizedLocal = normalizePairFile(file, local, localNode);
    const normalizedPartner = normalizePairFile(file, partner, partnerNode);
    if (normalizedLocal !== normalizedPartner)
      errors.push(`Unexpected configuration difference: ${file}.`);
    else if (local.replaceAll("\r\n", "\n") !== partner.replaceAll("\r\n", "\n"))
      variants.push(file);
  }
  return { errors, variants };
}
