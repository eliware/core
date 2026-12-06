export default function sortKeaPeers(peers) {
  return [...peers].sort((left, right) => left.name.localeCompare(right.name));
}
