import { randomUUID } from "node:crypto";
import isOlderDeploymentRun from "./run-order.mjs";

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
        if (isOlderDeploymentRun(status, existing)) return;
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
