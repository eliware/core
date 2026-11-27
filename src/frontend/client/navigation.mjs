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

export default function renderNavigation(document, onHashChange) {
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
