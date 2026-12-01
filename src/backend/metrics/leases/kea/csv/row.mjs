export default function parseKeaCsvRow(line) {
  const values = line
    .match(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/gu)
    .map((value) => value.replace(/,$/u, "").replace(/^"|"$/gu, "").replace(/""/gu, '"'));
  if (!line.endsWith(",") && values.at(-1) === "") values.pop();
  return values;
}
