import parseInstanceBlocks from "./instance/parser.mjs";
import extractInstanceFields from "./instance/fields.mjs";

export default function parseInstances(text) {
  const blocks = parseInstanceBlocks(text);
  if (!blocks) return null;
  return new Map(
    [...blocks].map(([name, { body, validationBody }]) => [
      name,
      extractInstanceFields(body, validationBody),
    ]),
  );
}
