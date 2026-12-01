export default function parseHaproxyRows(csv) {
  const lines = csv.trim().split(/\r?\n/u).filter(Boolean);
  if (lines.length < 2) throw new Error("HAProxy returned no statistics");
  const headers = lines[0].replace(/^#\s*/u, "").split(",");
  return lines
    .slice(1)
    .map((line) =>
      Object.fromEntries(line.split(",").map((value, index) => [headers[index], value])),
    );
}
