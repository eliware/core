import { readFile as nodeReadFile } from "node:fs/promises";

export default async function readKeepalivedPid(metric, { readFile = nodeReadFile } = {}) {
  const pidSource = await readFile(metric.pidPath ?? "/run/keepalived.pid", "utf8");
  const pid = Number(pidSource.trim());
  return Number.isSafeInteger(pid) && pid > 0 ? pid : null;
}
