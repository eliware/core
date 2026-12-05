import createFirewallStatements from "./statements.mjs";

export default function parseFirewallState(text) {
  const state = createFirewallStatements(text);
  return {
    statements: state.statements,
    table: state.table,
    committed: state.committed,
    tables: state.tables,
  };
}
