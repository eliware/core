import { readFile as nodeReadFile } from "node:fs/promises";

export default function readVrrpSnapshot(metric, dependencies = {}) {
  const readFile = dependencies.readFile ?? nodeReadFile;
  return readFile(metric.path ?? "/tmp/keepalived.json", "utf8");
}
