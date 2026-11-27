import renderDataTable from "../data-table.mjs";

function appendText(document, parent, tag, className, value) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = value;
  parent.append(element);
  return element;
}

function displayValue(value) {
  return value === null || value === undefined || value === "" ? "—" : String(value);
}

export default function renderMetricCard(document, parent, component) {
  const card = document.createElement("article");
  card.className = "service-card";
  const header = document.createElement("div");
  header.className = "service-card-heading";
  appendText(
    document,
    header,
    "span",
    `health-indicator state-${component.status ?? "unknown"}`,
    "",
  );
  appendText(document, header, "h3", "", component.name ?? component.type ?? "Service");
  if (component.routerName)
    appendText(document, header, "span", "router-label", component.routerName);
  if (component.type)
    appendText(document, header, "span", "metric-source", `Source: ${component.type}`);
  appendText(
    document,
    header,
    "span",
    `badge state-${component.status ?? "unknown"}`,
    component.status ?? "unknown",
  );
  card.append(header);
  if (component.detail) appendText(document, card, "p", "service-detail", component.detail);
  if (component.checkedAt)
    appendText(
      document,
      card,
      "p",
      "subtle",
      `Checked ${new Date(component.checkedAt).toLocaleString()}`,
    );
  const values = component.values;
  if (values && typeof values === "object") {
    const scalars = Object.entries(values).filter(
      ([, value]) => !Array.isArray(value) && (value === null || typeof value !== "object"),
    );
    if (scalars.length) {
      const stats = document.createElement("dl");
      stats.className = "stat-grid";
      for (const [key, value] of scalars) {
        const item = document.createElement("div");
        appendText(document, item, "dt", "", key);
        appendText(document, item, "dd", "", displayValue(value));
        stats.append(item);
      }
      card.append(stats);
    }
    for (const [key, rows] of Object.entries(values).filter(
      ([key, value]) =>
        Array.isArray(value) && !(component.type === "dns-zones" && key === "zones"),
    ))
      renderDataTable(
        document,
        card,
        key,
        rows.map((row) => (row && typeof row === "object" ? row : { value: row })),
      );
    if (component.type === "dns-zones")
      for (const zone of values.zones ?? []) {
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
        card.append(details);
      }
  }
  parent.append(card);
}
