import * as fileSystem from "node:fs";
import { dirname } from "node:path";
import validatePeerToken from "./token.mjs";

export default function readPeerToken({
  path = "/etc/eliware/core/peer-token.json",
  fs = fileSystem,
  uid = process.getuid?.() ?? -1,
}) {
  const directory = fs.lstatSync(dirname(path));
  const file = fs.lstatSync(path);
  if (
    !directory.isDirectory() ||
    directory.uid !== 0 ||
    directory.mode & 0o077 ||
    !file.isFile() ||
    file.uid !== 0 ||
    file.mode & 0o077 ||
    uid !== 0
  )
    throw new Error("Core peer token requires a private root-owned location.");
  let record;
  try {
    record = JSON.parse(fs.readFileSync(path, "utf8"));
  } catch {
    throw new Error("Invalid Core peer token record.");
  }
  if (!/^[a-f0-9]{40}$/u.test(record.revision ?? ""))
    throw new Error("Invalid Core token revision.");
  return { token: validatePeerToken(record.token), revision: record.revision };
}
