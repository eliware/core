export default function statusText(result) {
  const {
    router,
    revision,
    observedAt,
    health,
    metrics,
    ha,
    routers,
    deployment,
    drift,
    component,
  } = result;
  const lines = [
    "Overall status  " + result.status,
    "Router " + router + " at " + observedAt,
    "Revision " + revision,
    "High availability  " + ha,
  ];
  function section(label, value) {
    lines.push(label);
    function print(data, indent) {
      if (data === null || typeof data !== "object") {
        lines.push(indent + String(data ?? "unavailable"));
        return;
      }
      for (const [key, item] of Object.entries(data)) {
        if (item !== null && typeof item === "object") {
          lines.push(
            indent +
              (Array.isArray(data) ? (item.name ?? item.id ?? "Entry " + (Number(key) + 1)) : key),
          );
          print(item, indent + "  ");
        } else lines.push(indent + key + "  " + String(item ?? "unavailable"));
      }
    }
    print(value, "  ");
  }
  if (component) lines.push("Component " + component);
  section("Unit health", health);
  section("Component metrics", metrics);
  if (!component) {
    section(
      "Router pair",
      routers?.routers.map(({ status, ...peer }) => (peer.local ? peer : { ...peer, status })) ??
        null,
    );
    const evidence = routers?.routers.find((row) => row.local)?.status?.availability;
    if (evidence) section("High availability evidence", evidence);
    section("Deployment", deployment);
    if (drift) section("Drift", drift);
  }
  return lines.map((line) => line.replace(/[\p{Cc}\p{Cf}]/gu, " "));
}
