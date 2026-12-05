export default function recordPwaAuditCheck(checks, name, passed, detail = "") {
  checks.push({ name, passed, detail });
}
