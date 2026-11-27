import getDefaultZoneOrigin from "./origin.mjs";
import processDnsOriginDirective from "./origin-directive.mjs";
import readStatements from "./statement-reader.mjs";

export default function readDnsZoneStatements(contents, fileName) {
  let origin = getDefaultZoneOrigin(fileName);
  const statements = [];
  for (const { line, sourceLine } of readStatements(contents)) {
    const directive = processDnsOriginDirective(line, origin);
    origin = directive.origin;
    if (!directive.isDirective) statements.push({ line, sourceLine, origin });
  }
  return { origin, statements };
}
