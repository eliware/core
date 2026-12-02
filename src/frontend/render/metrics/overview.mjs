function appendText(document, parent, tag, className, value) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = value;
  parent.append(element);
  return element;
}

export default function renderMetricOverview(document, summary, components) {
  if (!summary) return;
  summary.replaceChildren();
  for (const component of components) {
    const tile = document.createElement("article");
    tile.className = "summary-tile";
    tile.dataset.state = component.status ?? "unknown";
    appendText(document, tile, "span", "summary-state", component.status ?? "unknown");
    appendText(document, tile, "strong", "", component.name ?? component.type ?? "Service");
    const values = component.values ?? {};
    const scalar =
      Object.entries(values.totals ?? {}).find(([, value]) => typeof value === "number") ??
      Object.entries(values).find(([, value]) => typeof value === "number");
    if (scalar)
      appendText(document, tile, "span", "summary-value", `${scalar[0]}: ${String(scalar[1])}`);
    summary.append(tile);
  }
  if (!components.length)
    appendText(document, summary, "p", "empty-state", "No service metrics are configured.");
}
