import { randomUUID } from "node:crypto";
import { setTimeout as pause } from "node:timers/promises";

function problem(local, peer, verify) {
  if (
    peer.version !== 1 ||
    peer.router !== local.peer ||
    peer.peer !== local.router ||
    peer.fingerprint !== local.fingerprint ||
    peer.groups.length !== local.groups.length
  )
    return "Peer identity or group policy differs.";
  if (peer.phase !== "normal") return "The peer has a maintenance request.";
  if (peer.failures.includes("default-route")) return "The peer default route failed verification.";
  if (peer.failures.includes("tunnel-forwarding"))
    return "The peer tunnel or return path failed verification.";
  if (!Array.isArray(peer.failures) || peer.failures.length)
    return "Check required units, routes and tunnel traffic on the peer.";
  for (const group of local.groups) {
    const other = peer.groups.find((item) => item.id === group.id);
    if (other?.ready !== true)
      return "The peer lacks stable election readiness for " + group.id + ".";
    if (verify) {
      if (group.owner !== "none" || other.owner !== "all")
        return "Waiting for exclusive peer ownership of " + group.id + ".";
    } else if (!(
      (group.owner === "all" && other.owner === "none") ||
      (group.owner === "none" && other.owner === "all")
    ))
      return "Ownership conflicts or remains incomplete for " + group.id + ".";
  }
  return null;
}

export default async function operate(
  operation,
  { state, local, remote, wait = pause, now = Date.now, caller = "local-root" },
) {
  if (!["status", "history", "check", "verify", "enter", "exit", "switchover"].includes(operation))
    throw new Error();
  const id = randomUUID();
  const save = (phase, result) => state.save(phase, { id, operation, caller, time: now(), result });
  const fail = (reason) => {
    if (operation !== "check") save(state.phase === "checking" ? "normal" : state.phase, reason);
    return { ok: false, safeToStop: false, reason };
  };
  if (operation === "history") return { ok: true, history: state.history };
  if (operation === "status") return local();
  if (operation === "exit" && state.phase === "checking") {
    save("normal", "cancelled");
    return { ok: true, safeToStop: false };
  }
  if (operation === "verify" && state.phase !== "held")
    return fail("Enter maintenance before verification.");
  if (operation === "exit" && state.phase === "normal") return { ok: true, safeToStop: false };
  const enter = operation === "enter" || operation === "switchover";
  if (enter && state.phase === "normal") save("checking", "started");
  const pair = async (verify) => {
    const peer = await remote();
    const self = await local();
    if (!Number.isSafeInteger(peer.time) || Math.abs(now() - peer.time) > 15000) throw new Error();
    return { self, time: peer.time, reason: problem(self, peer, verify) };
  };
  try {
    if (operation === "exit") {
      const { self, reason } = await pair(false);
      if (reason) return fail(reason);
      if (self.failures.length || !self.groups.every((item) => item.ready))
        return fail("Restore local services, routes and stable election readiness before exit.");
      save("normal", "released");
      return { ok: true, safeToStop: false };
    }
    if (operation === "check" || state.phase === "checking") {
      const { self, reason } = await pair(false);
      if (reason) return fail(reason);
      if (operation === "check") return { ok: true, safeToStop: false, groups: self.groups };
      save("held", "requested");
    }
    let last = 0,
      consecutive = 0,
      reason;
    for (let attempt = 0; attempt < 12; attempt++) {
      if (attempt) await wait(1000);
      const sample = await pair(true);
      reason = sample.time <= last ? "The peer repeated an earlier report." : sample.reason;
      last = sample.time;
      consecutive = reason ? 0 : consecutive + 1;
      if (consecutive === 2) {
        save("held", "verified");
        return { ok: true, safeToStop: true, peerReady: true, localGroups: sample.self.groups };
      }
    }
    return fail(reason ?? "Repeat verification to confirm stable ownership.");
  } catch {
    return fail("Cannot verify a fresh peer and local report. Check SSH access and both routers.");
  }
}
