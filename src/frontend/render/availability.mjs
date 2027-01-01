import time from "../time-format.mjs";

function duration(value) {
  return Number.isFinite(value) ? value + " ms" : "unknown";
}

export default function renderAvailability(document, card, report) {
  let container = card;
  const add = (value, tag = "p") => {
    const item = document.createElement(tag);
    item.className = "service-detail";
    item.textContent = value;
    container.append(item);
  };
  add("High availability", "strong");
  if (!report) return add("No evidence from this router version.");
  const {
    maintenance,
    groups,
    routing,
    dhcp,
    endpoints,
    services,
    samples,
    secretState,
    secretsAvailable,
    drift,
    recent,
  } = report;
  add("Maintenance " + maintenance + " · Services " + services + " · Samples " + samples);
  for (const group of groups)
    add(
      group.id +
        " · Last role " +
        group.role +
        " at " +
        time(group.checkedAt) +
        " · " +
        (group.ready ? "Ready" : "Readiness unconfirmed") +
        " · Replication " +
        group.replication +
        " · Sync age " +
        duration(group.syncAgeMs),
    );
  add(
    routing
      ? "BGP " +
          routing.established +
          " up · " +
          routing.down +
          " down · Routes " +
          routing.routes +
          " · Last change " +
          time(routing.lastBgpChange)
      : "Routing unknown",
  );
  add(
    "DHCP " +
      (dhcp.units.join(", ") || "unknown") +
      " · Active leases " +
      (dhcp.leases ?? "unknown"),
  );
  add(
    "WireGuard · " +
      (endpoints
        .map(
          (peer, index) =>
            "Peer " +
            (index + 1) +
            (peer.present ? " handshake age " : " endpoint missing · handshake age ") +
            duration(peer.handshakeAgeMs),
        )
        .join(" · ") || "unknown"),
  );
  add(
    "Secrets " +
      (secretsAvailable ? "available" : "unconfirmed") +
      " · Last installation " +
      secretState,
  );
  add(
    "Configuration " +
      drift.state +
      " · Desired " +
      (drift.desired ?? "unknown") +
      " · Installed " +
      (drift.installed ?? "unknown") +
      " · Active " +
      (drift.active ?? "unknown"),
  );
  add("Last deployment " + report.operation);
  add("Recent events", "strong");
  if (!recent.length) return add("No recorded transitions.");
  container = document.createElement("div");
  container.className = "transition-history";
  container.tabIndex = 0;
  card.append(container);
  for (const event of recent) {
    const { group, transitionId, cause, startedAt, result, durationMs, connectivity, steps } =
      event;
    add(
      time(startedAt) +
        " · " +
        group +
        " · " +
        cause +
        " · " +
        result +
        " in " +
        duration(durationMs) +
        " · " +
        transitionId,
    );
    add(
      steps
        .map((step) => step.operation + " " + step.result + " +" + duration(step.offsetMs))
        .join(" · "),
    );
    add(
      "Connectivity " +
        connectivity +
        " · Election " +
        duration(event.electionMs) +
        " · Routing " +
        duration(event.routingMs) +
        " · Handshake " +
        duration(event.handshakeMs) +
        " · DHCP " +
        duration(event.dhcpMs) +
        " · Total " +
        duration(event.totalMs),
    );
  }
}
