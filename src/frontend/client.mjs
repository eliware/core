import renderMetrics from "./render/metrics.mjs";
import renderHealth from "./render/health.mjs";
import renderDeployment from "./render/deployment.mjs";
import createClientStatus from "./client/status.mjs";
import formatHighAvailability from "./client/ha-state.mjs";

function formatTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

const viewTitles = {
  overview: "Overview",
  interfaces: "Interfaces",
  routing: "Routing",
  arp: "ARP table",
  vrrp: "VRRP",
  dns: "DNS",
  dhcp: "DHCP",
  firewall: "Firewall",
  vpn: "VPN",
  proxy: "HAProxy",
  system: "System",
  deployment: "Deployments",
};

function renderNavigation(document, onHashChange) {
  const navigation = document.querySelector("[data-navigation]");
  if (!navigation) return;
  const activate = (name) => {
    const view = viewTitles[name] ? name : "overview";
    const title = document.querySelector("[data-page-title]");
    if (title) title.textContent = viewTitles[view];
    for (const button of navigation.querySelectorAll("[data-view]"))
      button.classList.toggle("active", button.dataset.view === view);
    for (const panel of document.querySelectorAll("[data-view-panel]"))
      panel.hidden = panel.dataset.viewPanel !== view;
  };
  navigation.addEventListener("click", (event) => {
    const button = event.target.closest("[data-view]");
    if (!button) return;
    location.hash = `/${button.dataset.view}`;
    activate(button.dataset.view);
  });
  globalThis.addEventListener?.("hashchange", () => {
    activate(location.hash.slice(2));
    onHashChange();
  });
  activate(location.hash.slice(2) || "overview");
}

function renderRouters(document, routers) {
  const cards = document.querySelector("[data-router-cards]");
  if (!cards) return;
  cards.replaceChildren();
  const list = routers?.routers ?? [];
  const localName = list.find((router) => router.local)?.name ?? "Local router";
  const peer = list.find((router) => !router.local);
  const mapLocal = document.querySelector("[data-map-local]");
  const mapPeer = document.querySelector("[data-map-peer]");
  const refresh = document.querySelector("[data-peer-refresh]");
  const highAvailability = document.querySelector("[data-ha-state]");
  if (mapLocal) mapLocal.textContent = localName;
  if (mapPeer) mapPeer.textContent = peer?.name ?? "Peer router";
  if (highAvailability) highAvailability.textContent = formatHighAvailability(list, peer);
  if (refresh)
    refresh.textContent = peer?.configured
      ? `Refreshes every ${Math.round((routers.refreshIntervalMs ?? 45_000) / 1000)} seconds`
      : "Peer link is not configured";
  for (const router of list) {
    const card = document.createElement("article");
    card.className = "router-card";
    const header = document.createElement("div");
    header.className = "router-card-heading";
    const status = router.reachable
      ? "healthy"
      : router.configured
        ? "unavailable"
        : "unconfigured";
    const dot = document.createElement("span");
    dot.className = `health-indicator state-${status}`;
    header.append(dot);
    const name = document.createElement("strong");
    name.textContent = router.name ?? "Router";
    header.append(name);
    const state = document.createElement("span");
    state.className = `badge state-${status}`;
    state.textContent = status;
    header.append(state);
    card.append(header);
    const age = document.createElement("p");
    age.className = "subtle";
    age.textContent = router.reachable
      ? `Status checked ${formatTime(router.checkedAt)} · ${Math.floor((router.dataAgeMs ?? 0) / 1000)} seconds old`
      : router.lastSuccessAt
        ? `Last successful update ${formatTime(router.lastSuccessAt)} · ${Math.floor((router.dataAgeMs ?? 0) / 1000)} seconds old`
        : (router.error ?? "No peer status received");
    card.append(age);
    if (router.status) {
      const counts = document.createElement("p");
      counts.className = "router-summary";
      const units = router.status.health?.units ?? [];
      const metrics = router.status.metrics?.components ?? [];
      counts.textContent = `${units.length} managed services · ${metrics.length} metric sources`;
      card.append(counts);
    } else if (router.configured && !router.reachable) {
      const unavailable = document.createElement("p");
      unavailable.className = "service-detail";
      unavailable.textContent = "Peer values are hidden because the latest refresh failed.";
      card.append(unavailable);
    }
    cards.append(card);
  }
}

export default function renderHome(document, options = {}) {
  const { fetcher = fetch, setIntervalFn = setInterval, now = () => new Date() } = options;
  const status = document.querySelector("[data-status]");
  const clientStatus = createClientStatus(document, status);
  if (!clientStatus.canRender) return undefined;
  renderNavigation(document, () => void refresh());

  let refreshing = false;
  async function refresh() {
    if (refreshing) return;
    refreshing = true;
    try {
      const response = await fetcher("/api/status", { cache: "no-store" });
      if (!response.ok) throw new Error("Status request failed.");
      const data = await response.json();
      const banner = document.querySelector("[data-stale-banner]");
      if (banner) banner.hidden = true;
      renderHealth(document, data);
      renderMetrics(document, data?.metrics, data?.routers);
      renderDeployment(document, data?.deployment);
      renderRouters(document, data?.routers);
      if (status) status.textContent = `Updated ${formatTime(now())}`;
    } catch {
      clientStatus.showUnavailable();
    } finally {
      refreshing = false;
    }
  }

  globalThis.addEventListener?.("pageshow", () => void refresh());
  void refresh();
  return setIntervalFn(() => void refresh(), 30_000);
}
