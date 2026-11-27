export default function resolveNamedReference(directive, reference) {
  const managed = reference.match(/^\/eliware\/[^/]+\/(.+)$/u)?.[1];
  if (managed) return managed;
  const systemPath = reference.match(/^\/(etc|var|scripts)\/(.+)$/u);
  if (directive === "include" && systemPath) return `${systemPath[1]}/${systemPath[2]}`;
  if (reference.startsWith("zones/")) return `var/named/${reference}`;
  if (directive === "include" && !reference.startsWith("/"))
    return `etc/${reference.replace(/^\.\//u, "")}`;
  return undefined;
}
