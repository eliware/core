import renderDataTable from "../data-table.mjs";
import renderDnsZones from "./zones.mjs";

function displayValue(value) {
  return value === null || value === undefined || value === "" ? "—" : String(value);
}

export default function renderMetricValues(document, parent, component) {
  const values = component.values;
  if (!values || typeof values !== "object") return;
  const scalars = Object.entries(values).filter(
    ([, value]) => !Array.isArray(value) && (value === null || typeof value !== "object"),
  );
  if (scalars.length) {
    const stats = document.createElement("dl");
    stats.className = "stat-grid";
    for (const [key, value] of scalars) {
      const item = document.createElement("div");
      const label = document.createElement("dt");
      label.textContent = key;
      const result = document.createElement("dd");
      result.textContent = displayValue(value);
      item.append(label, result);
      stats.append(item);
    }
    parent.append(stats);
  }
  for (const [key, rows] of Object.entries(values).filter(
    ([key, value]) => Array.isArray(value) && !(component.type === "dns-zones" && key === "zones"),
  ))
    renderDataTable(
      document,
      parent,
      key,
      rows.map((row) => (row && typeof row === "object" ? row : { value: row })),
    );
  if (component.type === "dns-zones") renderDnsZones(document, parent, values.zones);
}
