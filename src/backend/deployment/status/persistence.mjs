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
      if (paths && fs.existsSync(paths.gitPath))
        fs.writeFileSync(paths.statusPath, JSON.stringify(status));
    },
  };
}
