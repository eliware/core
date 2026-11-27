import processDnsOriginDirective from "../origin-directive.mjs";

export default function processDnsZoneStatements(readStatements, initialOrigin) {
  let origin = initialOrigin;
  const statements = [];
  for (const { line, sourceLine } of readStatements) {
    const directive = processDnsOriginDirective(line, origin);
    origin = directive.origin;
    if (!directive.isDirective) statements.push({ line, sourceLine, origin });
  }
  return { origin, statements };
}
