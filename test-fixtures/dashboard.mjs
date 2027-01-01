export default function fixture(router = "core1") {
  const observedAt = "2027-01-01T12:00:00.000Z";
  const revision = "a".repeat(40);
  const unit = { name: "haproxy.service", status: "healthy", checkedAt: observedAt };
  const metric = {
    id: "haproxy",
    type: "haproxy",
    status: "healthy",
    values: { sessions: 5 },
    checkedAt: observedAt,
  };
  const health = { status: "healthy", checkedAt: observedAt, units: [unit] };
  const metrics = { checkedAt: observedAt, components: [metric] };
  return {
    ok: true,
    router,
    revision,
    observedAt,
    scope: "read",
    catalog: [{ id: "haproxy", unit: unit.name }],
    health,
    metrics,
    routers: {
      routers: [
        { local: true, name: router, status: { health, metrics } },
        { name: "peer", configured: true, reachable: false, dataAgeMs: 68000 },
      ],
    },
    deployment: {
      status: "failed",
      failedStep: "verify",
      steps: [{ name: "verify", status: "failed" }],
    },
  };
}
