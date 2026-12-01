const systemManagedIncludes = new Set([
  "/etc/crypto-policies/back-ends/bind.config",
  "/etc/named.root.key",
]);

export default function isSystemManagedNamedInclude(reference) {
  return systemManagedIncludes.has(reference);
}
