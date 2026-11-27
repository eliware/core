import { basename } from "node:path";

const recordTypes = new Set([
  "A",
  "AAAA",
  "CAA",
  "CNAME",
  "DS",
  "DNSKEY",
  "HTTPS",
  "MX",
  "NAPTR",
  "NS",
  "PTR",
  "RRSIG",
  "SOA",
  "SRV",
  "SSHFP",
  "SVCB",
  "TLSA",
  "TXT",
]);

function removeComment(line) {
  let quoted = false;
  let escaped = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (escaped) escaped = false;
    else if (character === "\\") escaped = true;
    else if (character === '"') quoted = !quoted;
    else if (character === ";" && !quoted) return line.slice(0, index);
  }
  return line;
}

function recordTokens(value) {
  return [...value.matchAll(/"(?:\\.|[^"\\])*"|[^\s]+/gu)].map(([token]) => token);
}

function normalizeOwner(owner, origin) {
  if (owner === "@") return origin;
  if (owner.endsWith(".")) return owner;
  return `${owner}.${origin}`;
}

export default function parseDnsZoneRecords(contents, fileName) {
  let origin = `${basename(fileName).replace(/\.(?:zone|db|dns)$/iu, "")}.`;
  let currentOwner = "@";
  let statement = "";
  let depth = 0;
  const records = [];
  for (const sourceLine of contents.replace(/^\uFEFF/u, "").split(/\r?\n/u)) {
    const cleanLine = removeComment(sourceLine);
    if (!cleanLine.trim()) continue;
    statement += `${statement ? " " : ""}${cleanLine.trim()}`;
    depth += [...cleanLine].filter((character) => character === "(").length;
    depth -= [...cleanLine].filter((character) => character === ")").length;
    if (depth > 0) continue;
    const line = statement;
    statement = "";
    const originDirective = line.match(/^\$ORIGIN\s+(\S+)/iu);
    if (originDirective) {
      origin = originDirective[1];
      continue;
    }
    if (line.startsWith("$")) continue;
    const omittedOwner = /^\s/u.test(sourceLine);
    const tokens = recordTokens(line);
    const typeStart = omittedOwner ? 0 : 1;
    const typeIndex = tokens.findIndex(
      (token, index) => index >= typeStart && recordTypes.has(token.toUpperCase()),
    );
    if (typeIndex < 0 || !tokens[typeIndex + 1]) continue;
    const owner = omittedOwner ? currentOwner : tokens[0];
    if (!omittedOwner) currentOwner = owner;
    const metadata = tokens.slice(omittedOwner ? 0 : 1, typeIndex);
    records.push({
      name: normalizeOwner(owner, origin),
      type: tokens[typeIndex].toUpperCase(),
      ttl: metadata.find((token) => /^\d+$/u.test(token)) ?? null,
      class:
        metadata.find((token) => ["IN", "CH", "HS"].includes(token.toUpperCase()))?.toUpperCase() ??
        "IN",
      data: tokens
        .slice(typeIndex + 1)
        .filter((token) => token !== "(" && token !== ")")
        .join(" "),
    });
  }
  return { origin, records };
}
