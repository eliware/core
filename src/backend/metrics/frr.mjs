import normalizeFrrPeers from "./frr/peers.mjs";
import normalizeFrrRoutes from "./frr/routes.mjs";

export default function summarizeFrr(summarySource, routeSource) {
  const summary = typeof summarySource === "string" ? JSON.parse(summarySource) : summarySource;
  const peers = normalizeFrrPeers(summary);
  const routes = normalizeFrrRoutes(routeSource);
  const established = peers.filter(({ state }) => /^established$/iu.test(String(state))).length;
  return {
    totals: {
      peers: peers.length,
      established,
      down: peers.length - established,
      routes: routes.length,
    },
    peers,
    routes,
  };
}
