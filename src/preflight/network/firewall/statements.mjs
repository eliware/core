const supportedTables = new Set(["filter", "nat", "mangle", "raw", "security"]);

export default function createFirewallStatements(text) {
  const tables = new Map();
  const statements = [];
  let table = "";
  let committed = false;

  for (const [index, line] of text.split(/\r?\n/u).entries()) {
    const value = line.trim();
    if (!value || value.startsWith("#")) continue;
    const state = { line: index + 1, table, committed };
    if (value.startsWith("*")) {
      const name = value.slice(1);
      statements.push({
        ...state,
        kind: "table",
        name,
        supported: supportedTables.has(name),
        duplicate: tables.has(name),
      });
      table = name;
      committed = false;
      if (!tables.has(name)) tables.set(name, new Set());
    } else if (value === "COMMIT") {
      statements.push({ ...state, kind: "commit" });
      committed = true;
    } else if (value.startsWith(":")) {
      const match = value.match(/^:([A-Za-z0-9_+-]+)\s+(ACCEPT|DROP|REJECT|-)\s+\[\d+:\d+\]$/u);
      const chain = match?.[1];
      const chains = tables.get(table);
      const duplicate = Boolean(chain && chains?.has(chain));
      statements.push({ ...state, kind: "chain", chain, valid: Boolean(match), duplicate });
      if (match && chains && !duplicate && !committed) chains.add(chain);
    } else if (value.startsWith("-A ")) {
      const match = value.match(/^-A\s+([A-Za-z0-9_+-]+)\s+(.+)$/u);
      statements.push({
        ...state,
        kind: "rule",
        chain: match?.[1],
        rule: match?.[2] ?? "",
        chainExists: Boolean(match && tables.get(table)?.has(match[1])),
      });
    } else statements.push({ ...state, kind: "unknown" });
  }
  return { statements, table, committed, tables: [...tables.keys()] };
}
