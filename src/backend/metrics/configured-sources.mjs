const builtInMetrics = [
  ["interfaces", "Interfaces"],
  ["routes", "Routing table"],
  ["arp", "ARP table"],
  ["frr", "FRR"],
  ["vrrp", "VRRP"],
  ["firewall", "Firewall rules"],
  ["wireguard-peers", "WireGuard peers"],
  ["ntp", "Time synchronization"],
].map(([type, name]) => ({ component: { id: type, name }, metric: { type } }));

export default function selectConfiguredMetricSources(catalog) {
  const catalogMetrics = (catalog?.components ?? []).flatMap((component) =>
    (component.metrics ?? []).map((metric) => ({ component, metric })),
  );
  const builtInTypes = new Set(builtInMetrics.map(({ metric }) => metric.type));
  const metricsByType = new Map();
  for (const entry of catalogMetrics) {
    const entries = metricsByType.get(entry.metric.type) ?? [];
    entries.push(entry);
    metricsByType.set(entry.metric.type, entries);
  }
  return [
    ...builtInMetrics.flatMap((builtIn) => {
      const matches = metricsByType.get(builtIn.metric.type);
      return matches?.length ? matches : [builtIn];
    }),
    ...catalogMetrics.filter(({ metric }) => !builtInTypes.has(metric.type)),
  ];
}
