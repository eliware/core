import renderDataTable from "./data-table.mjs";

const views = {
  interfaces: "interfaces",
  routes: "routing",
  frr: "routing",
  arp: "arp",
  vrrp: "vrrp",
  "dns-cache": "dns",
  "dns-zones": "dns",
  "dhcp-leases": "dhcp",
  haproxy: "proxy",
  "wireguard-peers": "vpn",
  firewall: "firewall",
  ntp: "system",
};

function text(document, parent, tag, className, value) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = value;
  parent.append(element);
  return element;
}

function display(value) {
  return value === null || value === undefined || value === "" ? "—" : String(value);
}

function renderComponent(document, parent, component, routerName) {
  const card = document.createElement("article");
  card.className = "service-card";
  const header = document.createElement("div");
  header.className = "service-card-heading";
  text(document, header, "span", `health-indicator state-${component.status ?? "unknown"}`, "");
  text(document, header, "h3", "", component.name ?? component.type ?? "Service");
  if (routerName) text(document, header, "span", "router-label", routerName);
  if (component.type) text(document, header, "span", "metric-source", `Source: ${component.type}`);
  text(
    document,
    header,
    "span",
    `badge state-${component.status ?? "unknown"}`,
    component.status ?? "unknown",
  );
  card.append(header);
  if (component.detail) text(document, card, "p", "service-detail", component.detail);
  if (component.checkedAt)
    text(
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
        text(document, item, "dt", "", key);
        text(document, item, "dd", "", display(value));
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
        text(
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

export default function renderMetrics(document, metrics, routers) {
  const routerData = routers?.routers?.length
    ? routers.routers.filter((router) => router.status)
    : [{ name: "Local router", status: { metrics } }];
  const components = routerData.flatMap((router) =>
    (router.status.metrics?.components ?? []).map((component) => ({
      ...component,
      routerName: router.name,
    })),
  );
  const checkedAt = document.querySelector("[data-metrics-checked-at]");
  if (checkedAt)
    checkedAt.textContent = metrics?.checkedAt
      ? `Updated ${new Date(metrics.checkedAt).toLocaleString()}`
      : "Waiting for first check";
  for (const view of document.querySelectorAll?.("[data-service-view]") ?? [])
    view.replaceChildren();
  for (const component of components) {
    const category = views[component.type] ?? "system";
    const target = document.querySelector(`[data-service-view="${category}"]`);
    if (target) renderComponent(document, target, component, component.routerName);
  }
  const summary = document.querySelector("[data-summary-grid]");
  if (summary) {
    summary.replaceChildren();
    for (const component of components) {
      const tile = document.createElement("article");
      tile.className = "summary-tile";
      tile.dataset.state = component.status ?? "unknown";
      text(document, tile, "span", "summary-state", component.status ?? "unknown");
      text(document, tile, "strong", "", component.name ?? component.type ?? "Service");
      const scalar = Object.entries(component.values ?? {}).find(
        ([, value]) => typeof value === "number",
      );
      if (scalar)
        text(document, tile, "span", "summary-value", `${scalar[0]}: ${display(scalar[1])}`);
      summary.append(tile);
    }
    if (!components.length)
      text(document, summary, "p", "empty-state", "No service metrics are configured.");
  }
}
