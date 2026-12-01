export default function normalizeDnsZoneOwner(owner, origin) {
  if (owner === "@") return origin;
  if (owner.endsWith(".")) return owner;
  return `${owner}.${origin}`;
}
