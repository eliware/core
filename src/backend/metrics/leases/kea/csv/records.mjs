import parseKeaCsvRow from "./row.mjs";

export default function parseKeaCsvRecords(source) {
  const rows = source.trim().split(/\r?\n/u);
  if (rows.length < 2) return [];
  const headers = parseKeaCsvRow(rows[0]);
  return rows.slice(1).map((line) => {
    const values = parseKeaCsvRow(line);
    return Object.fromEntries(headers.map((header, index) => [header, values[index]]));
  });
}
