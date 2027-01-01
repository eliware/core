import renderAvailability from "./availability.mjs";
import formatHighAvailability from "../client/ha-state.mjs";
import formatTime from "../time-format.mjs";

export default function renderRouters(document, routers) {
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
      ? router.dataAgeMs > 2 * (routers.refreshIntervalMs ?? 45000)
        ? "stale"
        : router.status?.health?.status === "unhealthy"
          ? "degraded"
          : "reachable"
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
      if (router.reachable && status !== "stale")
        renderAvailability(document, card, router.status.availability);
    } else if (router.configured && !router.reachable) {
      const unavailable = document.createElement("p");
      unavailable.className = "service-detail";
      unavailable.textContent = "Peer values are hidden because the latest refresh failed.";
      card.append(unavailable);
    }
    cards.append(card);
  }
}
