import { parse as parseJsonc } from "jsonc-parser";

export default function transformKeaDocument(text, transform) {
  const config = parseJsonc(text);
  transform(config);
  return JSON.stringify(config, null, 2);
}
