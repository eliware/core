function parseRow(line) {
  const values = line
    .match(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/gu)
    .map((value) => value.replace(/,$/u, "").replace(/^"|"$/gu, "").replace(/""/gu, '"'));
  if (!line.endsWith(",") && values.at(-1) === "") values.pop();
  return values;
}

export default function parseKeaCsvRecords(source) {
  const rows = source.trim().split(/\r?\n/u);
  if (rows.length < 2) return [];
  const headers = parseRow(rows[0]);
  return rows.slice(1).map((line) => {
    const values = parseRow(line);
    return Object.fromEntries(headers.map((header, index) => [header, values[index]]));
  });
}
