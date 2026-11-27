import { readFile as nodeReadFile, readlink as nodeReadlink } from "node:fs/promises";
import isKeepalivedProcess from "./process-identity.mjs";

export default async function verifyKeepalivedProcess(
  metric,
  { readFile = nodeReadFile, readlink = nodeReadlink } = {},
) {
  const pidSource = await readFile(metric.pidPath ?? "/run/keepalived.pid", "utf8");
  const pid = Number(pidSource.trim());
  if (!Number.isSafeInteger(pid) || pid <= 0) return null;
  if (!(await isKeepalivedProcess(pid, { readFile, readlink }))) return null;
  return pid;
}
