import checkPath from "../sops/path.mjs";

export default function saveHistory(io, group, entry) {
  const path = "/etc/eliware/core/events-" + group + ".json";
  try {
    const prior = checkPath(io, path) ? JSON.parse(io.readFileSync(path, "utf8")) : [];
    const temp = path + "." + entry.transitionId;
    io.writeFileSync(temp, JSON.stringify([...prior.slice(-19), entry]), {
      flag: "wx",
      mode: 0o600,
    });
    io.renameSync(temp, path);
  } catch {
    // Continue elections if Core cannot save history.
    return false;
  }
  return true;
}
