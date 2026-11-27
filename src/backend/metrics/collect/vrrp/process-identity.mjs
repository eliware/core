import { basename } from "node:path";

export default async function isKeepalivedProcess(pid, { readFile, readlink }) {
  const processName = await readFile(`/proc/${pid}/comm`, "utf8");
  if (processName.trim() !== "keepalived") return false;
  const executable = await readlink(`/proc/${pid}/exe`);
  return basename(executable).replace(/ \(deleted\)$/u, "") === "keepalived";
}
