import installPeerToken from "../src/backend/peer/access/install-peer-token.mjs";

try {
  const [repository, revision] = process.argv.slice(2);
  if (!repository || !revision) throw new Error("Missing arguments.");
  console.log(
    installPeerToken({
      repository,
      revision,
      identity: "/etc/eliware/age/identity.txt",
      destination: "/etc/eliware/core/peer-token.json",
    }),
  );
} catch {
  console.error("Core could not install the peer token.");
  process.exitCode = 1;
}
