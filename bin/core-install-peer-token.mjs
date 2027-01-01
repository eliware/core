import registerAuditOutput from "../src/backend/audit-output.mjs";
import requireEnforcing from "../src/backend/enforcing.mjs";
import audit from "../src/backend/audit.mjs";
import installPeerToken from "../src/backend/peer/access/install-peer-token.mjs";

registerAuditOutput(console.error);

try {
  const [repository, revision] = process.argv.slice(2);
  if (!repository || !revision) throw new Error("Missing arguments.");
  requireEnforcing("install");
  console.log(
    installPeerToken({
      repository,
      revision,
      identity: "/etc/eliware/age/identity.txt",
      destination: "/etc/eliware/core/peer-token.json",
    }),
  );
  audit("local", "install", "peer-token", "passed");
} catch {
  audit("local", "install", "peer-token", "failed");
  console.error("Core could not install the peer token.");
  process.exitCode = 1;
}
