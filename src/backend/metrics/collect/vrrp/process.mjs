import { readFile as nodeReadFile, readlink as nodeReadlink } from "node:fs/promises";
import isKeepalivedProcess from "./process-identity.mjs";
import readKeepalivedPid from "./pid.mjs";

export default async function verifyKeepalivedProcess(
  metric,
  { readFile = nodeReadFile, readlink = nodeReadlink } = {},
) {
  const pid = await readKeepalivedPid(metric, { readFile });
  if (!pid) return null;
  if (!(await isKeepalivedProcess(pid, { readFile, readlink }))) return null;
  return pid;
}
