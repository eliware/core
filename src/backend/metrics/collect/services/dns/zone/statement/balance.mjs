export default function assertDnsZoneBalanced(depth) {
  if (depth !== 0) throw new Error("Unbalanced parentheses in DNS zone file.");
}
