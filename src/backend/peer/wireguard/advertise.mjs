import parseEndpoint from "../../metrics/collect/services/wireguard/peer/endpoint/parser.mjs";
import validateObservation from "./observation.mjs";
import getWireguardRole from "./role.mjs";

export default function getWireguardObservation(snapshot, policy, now = Date.now()) {
  if (!policy || getWireguardRole(snapshot, policy, now) !== "MASTER") return null;
  const matches = snapshot.metrics.components
    .filter((component) => component.type === "wireguard-peers" && component.status === "healthy")
    .flatMap((component) =>
      (component.values?.peers ?? []).map((peer) => ({ peer, checkedAt: component.checkedAt })),
    )
    .filter(
      ({ peer }) => peer.interface === policy.interface && peer.publicKey === policy.peerPublicKey,
    );
  if (matches.length !== 1) return null;
  const { peer, checkedAt } = matches[0];
  const endpoint = typeof peer.endpoint === "string" ? parseEndpoint(peer.endpoint) : null;
  if (!endpoint) return null;
  return validateObservation(
    {
      address: endpoint.host,
      port: Number(endpoint.port),
      peerIdentity: peer.publicKey,
      group: policy.group,
      role: "MASTER",
      observedAt: checkedAt,
      handshakeAt: peer.lastHandshakeAt,
    },
    { ...policy, localRole: "BACKUP", now },
  );
}
