function parseCsvLine(line) {
  const fields = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"') {
      if (quoted && line[index + 1] === '"') {
        field += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === "," && !quoted) {
      fields.push(field);
      field = "";
    } else {
      field += character;
    }
  }

  fields.push(field);
  return fields;
}

export default function parseHaproxyRows(csv) {
  const lines = csv.trim().split(/\r?\n/u).filter(Boolean);
  if (lines.length < 2) throw new Error("HAProxy returned no statistics");
  const headers = parseCsvLine(lines[0].replace(/^#\s*/u, ""));
  return lines
    .slice(1)
    .map((line) =>
      Object.fromEntries(parseCsvLine(line).map((value, index) => [headers[index], value])),
    );
}
