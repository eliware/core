import renderMetricValues from "./values.mjs";

function appendText(document, parent, tag, className, value) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = value;
  parent.append(element);
  return element;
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
  renderMetricValues(document, card, component);
  parent.append(card);
}
