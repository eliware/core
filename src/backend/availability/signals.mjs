export default function signals({ metrics, health }, now, previous) {
  const metric = (type) => metrics.components.find((row) => row.type === type);
  const frr = metric("frr");
  const totals = frr?.values?.totals;
  const routing = totals
    ? {
        established: totals.established,
        down: totals.down,
        routes: totals.routes,
        checkedAt: frr.checkedAt,
      }
    : null;
  if (routing) {
    const current = JSON.stringify(
      frr.values.peers.map((peer) => [peer.address, peer.state]).sort(),
    );
    if (previous.peers && previous.peers !== current) previous.changedAt = frr.checkedAt;
    previous.peers = current;
    routing.lastBgpChange = previous.changedAt ?? null;
  }
  const wireguard = metric("wireguard-peers");
  const endpoints = (wireguard?.values?.peers ?? []).slice(0, 32).map((peer) => {
    const age = now - Date.parse(peer.lastHandshakeAt);
    return {
      present: Boolean(peer.endpoint),
      handshakeAgeMs: Number.isFinite(age) && age >= 0 ? age : null,
    };
  });
  const age = now - Date.parse(metrics.checkedAt);
  return {
    samples: Number.isFinite(age) && age >= 0 ? (age > 600000 ? "stale" : "recent") : "unknown",
    routing,
    endpoints,
    dhcp: {
      leases: metric("dhcp-leases")?.values?.totals.activeLeases ?? null,
      units: health.units
        .filter((unit) => /^kea-.*\.service$/u.test(unit.name))
        .map((unit) => unit.status),
    },
    services: health.status,
  };
}
