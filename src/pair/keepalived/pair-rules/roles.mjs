export default function validateRoles(name, first, second) {
  return [first.state, second.state].includes("MASTER") &&
    [first.state, second.state].includes("BACKUP")
    ? []
    : [`Keepalived ${name} must have one MASTER and one BACKUP.`];
}
