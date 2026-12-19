import * as fs from "node:fs";
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { join } from "node:path";
import installPeerToken from "../src/backend/peer/access/install-peer-token.mjs";

const root = process.env.CORE_FIXTURE_DIR;
const sops = process.env.CORE_FIXTURE_SOPS;
const ageKeygen = process.env.CORE_FIXTURE_AGE_KEYGEN;
if (!root || !sops || !ageKeygen) throw new Error("Provide the fixture paths.");
const execute = (command, args, input) => {
  const result = spawnSync(command, args, { input, encoding: "utf8", maxBuffer: 1048576 });
  if (result.status !== 0) throw new Error("Fixture command failed.");
  return result.stdout.trim();
};
const repository = join(root, "repo");
fs.mkdirSync(repository, { mode: 0o700 });
fs.mkdirSync(join(repository, "config"), { mode: 0o700 });
const identities = ["a", "b"].map((name) => {
  const directory = join(root, name);
  fs.mkdirSync(directory, { mode: 0o700 });
  const identity = join(directory, "identity.txt");
  execute(ageKeygen, ["-o", identity]);
  return { directory, identity, recipient: execute(ageKeygen, ["-y", identity]) };
});
const wireguardKey = execute("wg", ["genkey"]);
const remoteKey = execute("wg", ["genkey"]);
const token = randomBytes(32).toString("hex");
const encrypted = execute(
  sops,
  [
    "encrypt",
    "--age",
    identities.map(({ recipient }) => recipient).join(","),
    "--input-type",
    "json",
    "--output-type",
    "json",
    "--filename-override",
    "peer-access.sops.json",
  ],
  JSON.stringify({ peerToken: token, wireguardKey, remoteKey }),
);
fs.writeFileSync(join(repository, "config", "peer-access.sops.json"), encrypted, { mode: 0o600 });
const git = (args) => execute("git", ["-C", repository, ...args]);
git(["init", "-b", "main"]);
git(["config", "user.name", "Fixture"]);
git(["config", "user.email", "fixture@example.com"]);
git(["add", "."]);
git(["commit", "-m", "Encrypted fixture"]);
const revision = git(["rev-parse", "HEAD"]);
for (const { directory, identity } of identities) {
  installPeerToken({
    repository,
    revision,
    identity,
    destination: join(directory, "token.json"),
    sops,
  });
  const decrypted = spawnSync(sops, ["decrypt", "--input-type", "json", "--output-type", "json"], {
    input: encrypted,
    encoding: "utf8",
    env: { PATH: process.env.PATH, SOPS_AGE_KEY_FILE: identity, SOPS_DISABLE_VERSION_CHECK: "1" },
  });
  if (decrypted.status !== 0) throw new Error("Fixture key recovery failed.");
  const keys = JSON.parse(decrypted.stdout);
  fs.writeFileSync(join(directory, "wg.key"), keys.wireguardKey, { mode: 0o600 });
  if (directory === identities[0].directory)
    fs.writeFileSync(join(root, "remote.key"), keys.remoteKey, { mode: 0o600 });
}
fs.writeFileSync(join(root, "remote.pub"), execute("wg", ["pubkey"], remoteKey), { mode: 0o600 });
fs.writeFileSync(join(root, "router.pub"), execute("wg", ["pubkey"], wireguardKey), {
  mode: 0o600,
});
