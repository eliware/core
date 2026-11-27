export default function formatHighAvailability(routers, peer) {
  const roles = (routers ?? []).flatMap((router) =>
    (router.status?.metrics?.components ?? [])
      .filter((component) => component.type === "vrrp")
      .flatMap((component) => component.values?.instances ?? [])
      .map((instance) => `${router.name ?? "Router"} · ${instance.state ?? "UNKNOWN"}`),
  );
  if (peer?.configured && !peer.reachable)
    return `Peer unavailable${roles.length ? ` · ${roles.join(" · ")}` : ""}`;
  return roles.length ? roles.join(" · ") : "VRRP state unavailable";
}
