import * as fs from "node:fs";
import { homedir } from "node:os";
import { execFileSync } from "node:child_process";
import { randomBytes, createHash } from "node:crypto";
import { join, relative, isAbsolute, sep } from "node:path";
import protect from "./windows.mjs";

export default function credential(
  root,
  { router, origin },
  {
    io = fs,
    home = homedir(),
    windows = process.platform === "win32",
    run = execFileSync,
    enroll = false,
  } = {},
) {
  const directory = join(home, ".eliware");
  const path = join(directory, router + ".json");
  const outside = relative(root, directory);
  if (!(outside.startsWith(".." + sep) || isAbsolute(outside)))
    throw new Error("Invalid credential path.");
  if (enroll) io.mkdirSync(directory, { recursive: true, mode: 0o700 });
  const parent = io.lstatSync(directory);
  if (
    io.realpathSync(directory) !== directory ||
    !parent.isDirectory() ||
    (!windows && (parent.uid !== process.getuid() || parent.mode & 0o077))
  )
    throw new Error("Unsafe directory.");
  if (enroll) {
    const token = "cli." + router + "." + randomBytes(32).toString("base64url");
    const record = JSON.stringify({ router, origin, repository: root, token });
    io.writeFileSync(path, windows ? protect(run, record, true) : record, {
      flag: "wx",
      mode: 0o600,
    });
    return createHash("sha256").update(token).digest("hex");
  }
  const file = io.lstatSync(path);
  if (
    !file.isFile() ||
    file.nlink !== 1 ||
    (!windows && (file.uid !== process.getuid() || file.mode & 0o077))
  )
    throw new Error("Unsafe permissions.");
  const stored = io.readFileSync(path, "utf8").trim();
  const record = JSON.parse(windows ? protect(run, stored, false) : stored);
  if (
    record.router !== router ||
    record.origin !== origin ||
    record.repository !== root ||
    typeof record.token !== "string" ||
    !/^cli\.[a-z][a-z0-9-]{0,62}\.[A-Za-z0-9_-]{43}$/u.test(record.token) ||
    record.token.split(".")[1] !== router
  )
    throw new Error("Untrusted router.");
  return record.token;
}
