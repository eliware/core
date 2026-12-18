function normalizeRoute(route, prefix = route.prefix ?? route.network ?? null) {
  return {
    prefix,
    protocol: route.protocol ?? route.type ?? null,
    nexthops: (route.nexthops ?? [])
      .map((hop) => hop.ip ?? hop.gateway ?? hop.interfaceName)
      .filter(Boolean),
    metric: route.metric ?? null,
    selected: route.selected ?? route.bestpath ?? null,
  };
}

export default function normalizeFrrRoutes(source) {
  const value = typeof source === "string" ? JSON.parse(source) : source;
  if (Array.isArray(value)) return value.map((route) => normalizeRoute(route));
  return Object.entries(value ?? {}).flatMap(([prefix, paths]) =>
    (Array.isArray(paths) ? paths : [paths]).map((path) => normalizeRoute(path, prefix)),
  );
}
