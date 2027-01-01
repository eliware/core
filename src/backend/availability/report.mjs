import * as fs from "node:fs";
import drift from "./drift.mjs";
import groups from "./groups.mjs";
import signals from "./signals.mjs";
import worker from "../deployment/admission/restart-active.mjs";

export default function createReport(
  root,
  { io = fs, now = Date.now, inspect = drift, active = worker } = {},
) {
  const started = now();
  const previous = {};
  let cached;
  return async (snapshot) => {
    const time = now();
    const deployment = { ...snapshot.deployment };
    if (deployment.status === "running" && (Date.parse(deployment.startedAt) || 0) < started) {
      try {
        if (!active(deployment)) deployment.status = "stale";
      } catch {
        deployment.status = "unknown";
      }
    }
    const key = JSON.stringify([deployment.runId, deployment.status]);
    if (!cached || cached.key !== key || time - cached.time >= 10000)
      cached = { key, time, value: inspect(root, deployment) };
    const availability = {
      operation: deployment.status,
      ...groups(io, time),
      ...signals(snapshot, time, previous),
      drift: await cached.value,
    };
    return { ...snapshot, deployment, availability };
  };
}
