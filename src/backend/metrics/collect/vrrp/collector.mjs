import { readFile as readSnapshot } from "node:fs/promises";
import requestVrrpSnapshot from "./request-snapshot.mjs";

export default async function collectVrrpSnapshot(metric, dependencies) {
  try {
    await requestVrrpSnapshot(metric, dependencies);
  } catch {
    // Keep using the last snapshot when Keepalived cannot refresh it.
  }
  return (dependencies.readFile ?? readSnapshot)(metric.path ?? "/tmp/keepalived.json", "utf8");
}
