function text(document, parent, tag, className, value) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = value;
  parent.append(element);
  return element;
}

function flattenRecord(value, prefix = "", result = {}) {
  for (const [key, item] of Object.entries(value)) {
    const label = prefix ? `${prefix} ${key}` : key;
    if (item && typeof item === "object" && !Array.isArray(item))
      flattenRecord(item, label, result);
    else result[label] = item;
  }
  return result;
}

export default function renderDataTable(document, parent, label, rows) {
  if (!rows.length) return;
  const section = document.createElement("section");
  section.className = "data-section";
  text(document, section, "h3", "data-section-title", label);
  const parsedRows = rows.map((row) =>
    flattenRecord(row && typeof row === "object" ? row : { value: row }),
  );
  const fields = [...new Set(parsedRows.flatMap((row) => Object.keys(row)))];
  const wrapper = document.createElement("div");
  wrapper.className = "table-scroll";
  const table = document.createElement("table");
  const head = document.createElement("thead");
  const heading = document.createElement("tr");
  for (const field of fields) text(document, heading, "th", "", field);
  head.append(heading);
  const body = document.createElement("tbody");
  for (const row of parsedRows.slice(0, 500)) {
    const line = document.createElement("tr");
    for (const field of fields) text(document, line, "td", "", display(row[field]));
    body.append(line);
  }
  table.append(head, body);
  wrapper.append(table);
  section.append(wrapper);
  if (rows.length > 500)
    text(document, section, "p", "subtle", `Showing 500 of ${rows.length} records.`);
  parent.append(section);
}

function display(value) {
  if (value === null || value === undefined || value === "") return "—";
  if (Array.isArray(value)) return value.map(display).join(", ");
  return typeof value === "object" ? "—" : String(value);
}
