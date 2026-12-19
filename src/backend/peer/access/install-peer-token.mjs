import * as fileSystem from "node:fs";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { dirname, join } from "node:path";
import readPeerToken from "./read-peer-token.mjs";
import validatePeerToken from "./token.mjs";

export default function installPeerToken({
  repository,
  revision,
  identity,
  destination,
  sops = "/usr/local/bin/sops",
  fs = fileSystem,
  run = spawnSync,
  uid = process.getuid?.() ?? -1,
}) {
  if (uid !== 0 || !/^[a-f0-9]{40}$/u.test(revision ?? ""))
    throw new Error("A root caller and trusted commit are required.");
  for (const path of [identity, dirname(destination)]) {
    const stat = fs.lstatSync(path);
    if (
      stat.uid !== 0 ||
      stat.mode & 0o077 ||
      (path === identity ? !stat.isFile() : !stat.isDirectory())
    )
      throw new Error("Core credential paths must be private and root-owned.");
  }
  function command(executable, args, input, env) {
    const result = run(executable, args, {
      input,
      env,
      encoding: "utf8",
      maxBuffer: 1024 * 1024,
      timeout: 30000,
    });
    if (result.error || result.status !== 0) throw new Error("Core credential command failed.");
    return result.stdout.trim();
  }
  const env = {
    PATH: "/usr/local/bin:/usr/bin:/bin",
    SOPS_AGE_KEY_FILE: identity,
    SOPS_DISABLE_VERSION_CHECK: "1",
  };
  const git = (args) => command("git", ["-C", repository, ...args], undefined, env);
  if (git(["rev-parse", "--verify", "HEAD"]) !== revision)
    throw new Error("Core checkout does not match the trusted commit.");
  let previous;
  try {
    previous = readPeerToken({ path: destination, fs, uid });
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  if (previous?.revision === revision) return "unchanged";
  if (previous) git(["merge-base", "--is-ancestor", previous.revision, revision]);
  const encrypted = git(["show", `${revision}:config/peer-access.sops.json`]);
  const document = JSON.parse(encrypted);
  if (
    typeof document.peerToken !== "string" ||
    !document.peerToken.startsWith("ENC[AES256_GCM,") ||
    !document.sops?.age?.length
  )
    throw new Error("Core peer token must contain age-encrypted SOPS data.");
  const plaintext = command(
    sops,
    ["decrypt", "--input-type", "json", "--output-type", "json"],
    encrypted,
    env,
  );
  const token = validatePeerToken(JSON.parse(plaintext).peerToken);
  const temporary = join(dirname(destination), `.${randomUUID()}.tmp`);
  let fd;
  let created = false;
  try {
    fd = fs.openSync(temporary, "wx", 0o600);
    created = true;
    fs.writeFileSync(fd, JSON.stringify({ revision, token }));
    fs.fsyncSync(fd);
    fs.closeSync(fd);
    fd = undefined;
    fs.renameSync(temporary, destination);
    created = false;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
    if (created) fs.unlinkSync(temporary);
  }
  return "installed";
}
