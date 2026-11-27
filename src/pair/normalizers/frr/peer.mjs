function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}

export default function normalizeFrrPeer(text, peerAddress) {
  let normalized = text;
  if (peerAddress) {
    const boundary = new RegExp(`(?<![\\d.])${escapeRegex(peerAddress)}(?![\\d.])`, "gu");
    normalized = normalized.replace(boundary, "<peer-address>");
  }
  return normalized.replace(/(neighbor <peer-address> remote-as )\d+/gu, "$1<peer-as>");
}
