import readPeerToken from "../../peer/access/read-peer-token.mjs";

export default function resolvePeerToken(environment, read = readPeerToken) {
  const source = environment.CORE_PEER_TOKEN_SOURCE;
  const token = environment.CORE_PEER_TOKEN;
  if (!source) return token;
  if (source !== "sops" || token)
    throw new Error("Core peer token source must be sops without an environment token.");
  return read().token;
}
