import { randomUUID } from "node:crypto";
import checkPath from "../sops/path.mjs";

export default function stable(io, name, seconds, signature, now) {
  const path = "/run/core-election-" + name + ".json";
  const previous = checkPath(io, path) ? JSON.parse(io.readFileSync(path, "utf8")) : {};
  const since =
    previous.signature === signature && now >= previous.last && now - previous.last <= 5000
      ? previous.since
      : now;
  const temp = path + "-" + randomUUID();
  io.writeFileSync(temp, JSON.stringify({ since, last: now, signature }), {
    flag: "wx",
    mode: 0o600,
  });
  io.renameSync(temp, path);
  return now - since >= seconds * 1000;
}
