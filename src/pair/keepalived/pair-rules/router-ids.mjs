export default function validateRouterIds(left, right) {
  return left.routerId === right.routerId ? ["Keepalived router IDs must differ."] : [];
}
