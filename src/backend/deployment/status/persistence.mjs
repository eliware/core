import { randomUUID } from "node:crypto";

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
        temporaryPath = `${paths.statusPath}.${randomUUID()}.tmp`;
        fs.writeFileSync(temporaryPath, JSON.stringify(status), { flag: "wx", mode: 0o600 });
        fs.renameSync(temporaryPath, paths.statusPath);
      } catch {
        if (temporaryPath && typeof fs.unlinkSync === "function") {
          try {
            fs.unlinkSync(temporaryPath);
          } catch {}
        }
      }
    },
  };
}
