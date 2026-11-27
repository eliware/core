export default function resolveLocalScriptPath(path) {
  const managed = path.match(/^\/eliware\/[^/]+\/(.+)$/u)?.[1];
  if (managed) return managed;
  if (path.startsWith("/etc/keepalived/")) return `etc/keepalived/${path.split("/").at(-1)}`;
  return undefined;
}
