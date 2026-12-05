export default function createClientStatus(document, status) {
  const canRender = Boolean(document.querySelector("[data-health-list]"));
  if (!canRender && status) status.textContent = "Core dashboard assets loaded.";
  return {
    canRender,
    showUnavailable() {
      if (status) status.textContent = "Status is unavailable. Retrying shortly.";
      const banner = document.querySelector("[data-stale-banner]");
      if (banner) banner.hidden = false;
      for (const selector of [
        "[data-health-list]",
        "[data-summary-grid]",
        "[data-router-cards]",
        "[data-deployment-state]",
        "[data-deployment-start]",
        "[data-deployment-step]",
        "[data-deployment-result]",
        "[data-step-list]",
        '[data-service-view="interfaces"]',
        '[data-service-view="routing"]',
        '[data-service-view="arp"]',
        '[data-service-view="vrrp"]',
        '[data-service-view="dns"]',
        '[data-service-view="dhcp"]',
        '[data-service-view="firewall"]',
        '[data-service-view="vpn"]',
        '[data-service-view="proxy"]',
        '[data-service-view="system"]',
      ]) {
        const target = document.querySelector(selector);
        if (typeof target?.replaceChildren === "function") target.replaceChildren();
      }
      const summary = document.querySelector("[data-health-summary]");
      if (summary) summary.textContent = "Live status is unavailable";
      const dot = document.querySelector("[data-state-dot]");
      if (dot?.dataset) dot.dataset.state = "unavailable";
    },
  };
}
