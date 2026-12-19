import assert from "node:assert/strict";
import * as fs from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import installPeerToken from "../src/backend/peer/access/install-peer-token.mjs";
import readPeerToken from "../src/backend/peer/access/read-peer-token.mjs";

const sops = process.env.CORE_FIXTURE_SOPS;
const ageKeygen = process.env.CORE_FIXTURE_AGE_KEYGEN;
if (!sops || !ageKeygen) throw new Error("Provide the fixture tool paths.");
const root = fs.mkdtempSync(join(tmpdir(), "core-token-proof-"));
try {
  const repository = join(root, "repo");
  const privateDir = join(root, "private");
  const identity = join(privateDir, "identity.txt");
  const otherIdentity = join(privateDir, "other.txt");
  const destination = join(privateDir, "token.json");
  fs.mkdirSync(repository, { mode: 0o700 });
  fs.mkdirSync(privateDir, { mode: 0o700 });
  fs.mkdirSync(join(repository, "config"), { mode: 0o700 });
  const execute = (command, args, options = {}) =>
    execFileSync(command, args, {
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"],
      ...options,
    }).trim();
  const git = (args) => execute("git", ["-C", repository, ...args]);
  execute(ageKeygen, ["-o", identity]);
  execute(ageKeygen, ["-o", otherIdentity]);
  const recipient = execute(ageKeygen, ["-y", identity]);
  git(["init", "-b", "main"]);
  git(["config", "user.name", "Fixture"]);
  git(["config", "user.email", "fixture@example.com"]);
  const commit = (token) => {
    const result = spawnSync(
      sops,
      [
        "encrypt",
        "--age",
        recipient,
        "--input-type",
        "json",
        "--output-type",
        "json",
        "--filename-override",
        "peer-access.sops.json",
      ],
      {
        input: JSON.stringify({ peerToken: token }),
        encoding: "utf8",
        env: { PATH: process.env.PATH, SOPS_DISABLE_VERSION_CHECK: "1" },
      },
    );
    if (result.status !== 0) throw new Error("Fixture encryption failed.");
    fs.writeFileSync(join(repository, "config", "peer-access.sops.json"), result.stdout, {
      mode: 0o600,
    });
    git(["add", "config/peer-access.sops.json"]);
    git(["commit", "-m", "Encrypted fixture"]);
    return git(["rev-parse", "HEAD"]);
  };
  const firstToken = randomBytes(32).toString("hex");
  const first = commit(firstToken);
  const options = { repository, revision: first, identity, destination, sops };
  assert.equal(installPeerToken(options), "installed");
  assert(readPeerToken({ path: destination }).token === firstToken);
  assert.equal(fs.statSync(destination).mode & 0o077, 0);
  assert.equal(installPeerToken(options), "unchanged");
  assert.throws(() =>
    installPeerToken({ ...options, identity: otherIdentity, revision: "f".repeat(40) }),
  );
  const secondToken = randomBytes(32).toString("hex");
  const second = commit(secondToken);
  assert.throws(() => installPeerToken({ ...options, revision: second, identity: otherIdentity }));
  const interruptedFs = {
    ...fs,
    writeFileSync() {
      throw new Error("Interrupted");
    },
  };
  assert.throws(() => installPeerToken({ ...options, revision: second, fs: interruptedFs }));
  assert(readPeerToken({ path: destination }).token === firstToken);
  assert.equal(installPeerToken({ ...options, revision: second }), "installed");
  assert(readPeerToken({ path: destination }).token === secondToken);
  git(["checkout", "--detach", first]);
  assert.throws(() => installPeerToken(options));
  assert(readPeerToken({ path: destination }).token === secondToken);
  console.log("SOPS peer token recovery, rotation and rollback protection passed.");
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
