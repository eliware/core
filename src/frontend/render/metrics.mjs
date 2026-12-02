import renderMetricCard from "./metrics/card.mjs";
import renderMetricOverview from "./metrics/overview.mjs";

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
      ? `Local router checked ${new Date(metrics.checkedAt).toLocaleString()}`
      : "Waiting for first check";
  for (const view of document.querySelectorAll?.("[data-service-view]") ?? [])
    view.replaceChildren();
  for (const component of components) {
    const category = views[component.type] ?? "system";
    const target = document.querySelector(`[data-service-view="${category}"]`);
    if (target) renderMetricCard(document, target, component);
  }
  renderMetricOverview(document, document.querySelector("[data-summary-grid]"), components);
}
