export default function validatePriorities(name, first, second) {
  const master = first.state === "MASTER" ? first.priority : second.priority;
  const backup = first.state === "BACKUP" ? first.priority : second.priority;
  return master > backup ? [] : [`Keepalived ${name} MASTER priority must be higher.`];
}
