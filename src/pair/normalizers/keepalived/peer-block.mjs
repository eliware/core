export default function normalizePeerBlock(text) {
  return text.replace(/(unicast_peer\s*\{)([^}]*)(\})/gu, (_match, start, peers, end) => {
    return `${start}${peers.replace(/\S+/gu, "<peer-address>")}${end}`;
  });
}
