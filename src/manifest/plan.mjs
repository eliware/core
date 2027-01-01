export default function plan(manifest, observations) {
  const changes = [];
  for (const { kind, name, state } of observations) {
    const obsolete = kind === "file" && manifest.obsolete.includes(name);
    const unmanaged =
      (kind === "file" && !manifest.files.includes(name)) ||
      (kind === "service" && !manifest.services.includes(name));
    if (obsolete || unmanaged) {
      if (state !== "missing")
        changes.push({ kind, name, state: obsolete ? "obsolete" : "unmanaged" });
    } else if (state !== "current") changes.push({ kind, name, state });
  }
  return changes.sort((a, b) =>
    Buffer.compare(Buffer.from(a.kind + ":" + a.name), Buffer.from(b.kind + ":" + b.name)),
  );
}
