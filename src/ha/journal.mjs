import { randomUUID } from "node:crypto";
import checkPath from "../sops/path.mjs";

export default function journal(io) {
  const path = "/etc/eliware/core/ha-state.json";
  const state = checkPath(io, path)
    ? JSON.parse(io.readFileSync(path, "utf8"))
    : { version: 1, phase: "normal", history: [] };
  if (
    state.version !== 1 ||
    !["normal", "checking", "held"].includes(state.phase) ||
    !Array.isArray(state.history)
  )
    throw new Error();
  return {
    ...state,
    save(phase, entry) {
      const temp = path + "." + randomUUID();
      const history = [...this.history.slice(-49), { ...entry, phase }];
      const fd = io.openSync(temp, "wx", 0o600);
      try {
        io.writeFileSync(fd, JSON.stringify({ version: 1, phase, history }));
        io.fsyncSync(fd);
      } finally {
        io.closeSync(fd);
      }
      io.renameSync(temp, path);
      const directory = io.openSync("/etc/eliware/core", "r");
      try {
        io.fsyncSync(directory);
      } finally {
        io.closeSync(directory);
      }
      this.phase = phase;
      this.history = history;
    },
  };
}
