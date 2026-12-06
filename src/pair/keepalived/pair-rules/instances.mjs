export default function validateInstanceSet(first, second) {
  return first.size === second.size ? [] : ["Keepalived VRRP instance sets must match."];
}
