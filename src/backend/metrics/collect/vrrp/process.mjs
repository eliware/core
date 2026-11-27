import { readFile as nodeReadFile, readlink as nodeReadlink } from "node:fs/promises";
import { basename } from "node:path";

export default async function verifyKeepalivedProcess(
  metric,
  { readFile = nodeReadFile, readlink = nodeReadlink } = {},
) {
  const pidSource = await readFile(metric.pidPath ?? "/run/keepalived.pid", "utf8");
  const pid = Number(pidSource.trim());
  if (!Number.isSafeInteger(pid) || pid <= 0) return null;
  const processName = await readFile(`/proc/${pid}/comm`, "utf8");
  if (processName.trim() !== "keepalived") return null;
  const executable = await readlink(`/proc/${pid}/exe`);
  if (basename(executable).replace(/ \(deleted\)$/u, "") !== "keepalived") return null;
  return pid;
}
