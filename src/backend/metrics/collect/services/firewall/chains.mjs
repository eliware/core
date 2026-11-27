import parseFirewallCounter from "./counter.mjs";

export default function parseFirewallChain(line, table) {
  const match = /^:([^\s]+)\s+(\S+)\s+(\[\d+:\d+\])$/u.exec(line);
  if (!match) return null;
  return {
    table,
    chain: match[1],
    policy: match[2],
    ...parseFirewallCounter(match[3]),
  };
}
