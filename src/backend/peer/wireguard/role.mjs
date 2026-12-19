export default function getWireguardRole(snapshot, policy, now = Date.now()) {
  const matches = snapshot?.metrics?.components
    ?.filter(
      (component) =>
        component.type === "vrrp" &&
        component.status === "healthy" &&
        Number.isFinite(Date.parse(component.checkedAt)) &&
        Date.parse(component.checkedAt) <= now &&
        now - Date.parse(component.checkedAt) <= policy.maxAgeMs,
    )
    .flatMap((component) => component.values?.instances ?? [])
    .filter((instance) => instance.name === policy.group);
  return matches?.length === 1 ? matches[0].state : null;
}
