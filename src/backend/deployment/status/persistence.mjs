import { randomUUID } from "node:crypto";

function isOlderRun(incoming, existing) {
  if (!existing || incoming?.runId === existing.runId) return false;
  const incomingStart = Date.parse(incoming?.startedAt ?? "");
  const existingStart = Date.parse(existing?.startedAt ?? "");
  if (Number.isFinite(incomingStart) && Number.isFinite(existingStart)) {
    if (incomingStart !== existingStart) return incomingStart < existingStart;
    try {
      return BigInt(incoming.runId) < BigInt(existing.runId);
    } catch {
      return true;
    }
  }
  return false;
}

export default function createStatusPersistence(paths, fs) {
  return {
    load() {
      try {
        return paths ? JSON.parse(fs.readFileSync(paths.statusPath, "utf8")) : undefined;
      } catch {
        return undefined;
      }
    },
    save(status) {
      if (!paths) return;
      let temporaryPath;
      try {
        if (!fs.existsSync(paths.gitPath)) return;
        let existing;
        try {
          existing = JSON.parse(fs.readFileSync(paths.statusPath, "utf8"));
        } catch {}
        if (isOlderRun(status, existing)) return;
        temporaryPath = `${paths.statusPath}.${randomUUID()}.tmp`;
        fs.writeFileSync(temporaryPath, JSON.stringify(status), { flag: "wx", mode: 0o600 });
        fs.renameSync(temporaryPath, paths.statusPath);
      } catch (error) {
        if (temporaryPath && typeof fs.unlinkSync === "function") {
          try {
            fs.unlinkSync(temporaryPath);
          } catch {}
        }
        console.error("Core could not save deployment status.", error);
      }
    },
  };
}
