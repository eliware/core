import { readFile as readSnapshot } from "node:fs/promises";
import requestVrrpSnapshot from "./request-snapshot.mjs";

export default async function collectVrrpSnapshot(metric, dependencies) {
  await requestVrrpSnapshot(metric, dependencies);
  return (dependencies.readFile ?? readSnapshot)(metric.path ?? "/tmp/keepalived.json", "utf8");
}
