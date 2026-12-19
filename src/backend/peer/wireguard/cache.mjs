import { randomUUID } from "node:crypto";
import { lstat, mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import validateObservation from "./observation.mjs";
import getWireguardRole from "./role.mjs";

async function checkDirectory(directory) {
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const stat = await lstat(directory);
  if (!stat.isDirectory() || stat.mode & 0o077 || stat.uid !== process.getuid())
    throw new Error("WireGuard cache directory must be private and owned by the caller.");
}

async function readWireguardCache(directory) {
  await checkDirectory(directory);
  try {
    const path = join(directory, "endpoint.json");
    const stat = await lstat(path);
    if (!stat.isFile() || stat.mode & 0o077 || stat.uid !== process.getuid())
      throw new Error("WireGuard cache must be private and owned by the caller.");
    return JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

async function cacheWireguardObservation({ snapshot, local, policy, directory, now = Date.now() }) {
  if (!policy || getWireguardRole(local, policy, now) !== "BACKUP") return false;
  const previous = await readWireguardCache(directory);
  const observation = validateObservation(snapshot?.wireguardObservation, {
    ...policy,
    localRole: "BACKUP",
    now,
    lastObservedAt: previous?.observedAt,
  });
  if (!observation) return false;
  const temporary = join(directory, `.${randomUUID()}.tmp`);
  try {
    await writeFile(temporary, JSON.stringify(observation), { mode: 0o600, flag: "wx" });
    await rename(temporary, join(directory, "endpoint.json"));
  } finally {
    await unlink(temporary).catch((error) => {
      if (error.code !== "ENOENT") throw error;
    });
  }
  return true;
}
export default function createWireguardCache() {
  return {
    read: readWireguardCache,
    write: cacheWireguardObservation,
    directory: "/var/lib/eliware-core/wireguard",
  };
}
