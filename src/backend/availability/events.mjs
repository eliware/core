function elapsed(start, end) {
  return Number.isSafeInteger(start) && Number.isSafeInteger(end) && end >= start
    ? end - start
    : null;
}

export default function events(group, history, probes, now) {
  if (!Array.isArray(history)) return [];
  return history
    .slice(-20)
    .flatMap(({ transitionId, cause, stamp, startedAt, finishedAt, outcome, steps }) => {
      if (
        !/^[a-f0-9-]{36}$/u.test(transitionId) ||
        ![
          "master",
          "backup",
          "stop",
          "address",
          "fault",
          "recover",
          "maintenance",
          "resume",
        ].includes(cause) ||
        elapsed(startedAt, finishedAt) === null ||
        finishedAt > now
      )
        return [];
      const results = steps
        .filter(
          (step) =>
            [
              "event",
              "state",
              "withdraw",
              "tunnel",
              "rollback",
              "conntrack",
              "default-route",
            ].includes(step.operation) &&
            [
              "verified",
              "failed",
              "conflict",
              "duplicate",
              "active",
              "standby",
              "fault",
              "maintenance",
              "degraded",
              "promoting",
              "demoting",
              "initializing",
            ].includes(step.result),
        )
        .map(({ operation, result, timestamp }) => ({
          operation,
          result,
          offsetMs: elapsed(startedAt, timestamp),
        }));
      const probe =
        probes.find(
          (item) =>
            item?.transitionId === transitionId &&
            item.group === group &&
            Number.isSafeInteger(item.lossAt) &&
            item.lossAt <= stamp &&
            item.lossAt >= stamp - 3600000,
        ) ?? {};
      const measure = (key) =>
        Number.isSafeInteger(probe[key]) && probe[key] <= now && probe[key] >= stamp
          ? elapsed(probe.lossAt, probe[key])
          : null;
      const totalMs = measure("restoredAt");
      return [
        {
          group,
          transitionId,
          cause,
          stamp,
          startedAt,
          finishedAt,
          durationMs: finishedAt - startedAt,
          result: outcome === 0 ? "completed" : "failed",
          steps: results,
          connectivity: totalMs === null ? "unknown" : "observed",
          electionMs: measure("electedAt"),
          routingMs: measure("routedAt"),
          handshakeMs: measure("handshakeAt"),
          dhcpMs: measure("leaseAt"),
          totalMs,
        },
      ];
    });
}
