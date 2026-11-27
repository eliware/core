import hasFirewallRuleAction from "./firewall-rule.mjs";
import parseFirewallState from "./firewall/parser.mjs";

export default function validateFirewall(file, text) {
  const parsed = parseFirewallState(text);
  const errors = [];
  for (const statement of parsed.statements) {
    const { line, table, committed, kind } = statement;
    if (kind === "table") {
      if (table && !committed) errors.push(`FAIL ${file}:${line}: table ${table} lacks COMMIT.`);
      if (!statement.supported) errors.push(`FAIL ${file}:${line}: unsupported table.`);
      if (statement.duplicate)
        errors.push(`FAIL ${file}:${line}: duplicate table ${statement.name}.`);
    } else if (kind === "commit") {
      if (!table || committed) errors.push(`FAIL ${file}:${line}: unexpected COMMIT.`);
    } else if (kind === "chain") {
      if (!table || committed || !statement.valid || statement.duplicate)
        errors.push(`FAIL ${file}:${line}: invalid or duplicate chain declaration.`);
    } else if (kind === "rule") {
      if (!table || committed || !statement.chainExists || !hasFirewallRuleAction(statement.rule))
        errors.push(`FAIL ${file}:${line}: rule has an unknown chain or missing target.`);
    } else errors.push(`FAIL ${file}:${line}: unknown firewall statement.`);
  }
  if (parsed.table && !parsed.committed)
    errors.push(`FAIL ${file}: table ${parsed.table} lacks COMMIT.`);
  if (!parsed.tables.includes("filter")) errors.push(`FAIL ${file}: filter table is required.`);
  return errors;
}
