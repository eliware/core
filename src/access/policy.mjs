import * as fs from "node:fs";
import checkPath from "../sops/path.mjs";
export default function readPolicy(io = fs) {
  const path = "/etc/eliware/core/cli-access.json";
  checkPath(io, path, true);
  return JSON.parse(io.readFileSync(path, "utf8"));
}
