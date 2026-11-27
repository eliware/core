import normalizeFrrIdentity from "./frr/identity.mjs";
import normalizeFrrPeer from "./frr/peer.mjs";
import normalizeFrrWeights from "./frr/weights.mjs";

export default function normalizeFrr(path, text, node) {
  if (path !== "etc/frr/frr.conf") return text;
  return normalizeFrrWeights(normalizeFrrPeer(normalizeFrrIdentity(text), node?.peer?.ip));
}
