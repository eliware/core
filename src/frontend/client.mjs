import renderMetrics from "./render/metrics.mjs";
import renderHealth from "./render/health.mjs";
import renderDeployment from "./render/deployment.mjs";
import createClientStatus from "./client/status.mjs";
import renderNavigation from "./client/navigation.mjs";
import renderRouters from "./render/routers.mjs";

function formatTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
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
