export default function readUniqueInstanceValue(body, pattern, uniquePattern) {
  const matches = [...body.matchAll(uniquePattern)];
  return matches.length === 1 ? body.match(pattern)?.[1] : undefined;
}
