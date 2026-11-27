import renderDataTable from "../data-table.mjs";

function appendText(document, parent, tag, className, value) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = value;
  parent.append(element);
  return element;
}

export default function renderDnsZones(document, parent, zones = []) {
  for (const zone of zones) {
    const details = document.createElement("details");
    details.className = "zone-details";
    appendText(
      document,
      details,
      "summary",
      "zone-summary",
      `${zone.name} · ${zone.recordCount} records`,
    );
    renderDataTable(document, details, "Resource records", zone.records ?? []);
    parent.append(details);
  }
}
