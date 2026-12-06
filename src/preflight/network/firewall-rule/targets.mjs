const targets = new Set([
  "ACCEPT",
  "DROP",
  "REJECT",
  "RETURN",
  "DNAT",
  "SNAT",
  "MASQUERADE",
  "LOG",
  "QUEUE",
  "NFQUEUE",
  "NOTRACK",
  "MARK",
  "CONNMARK",
  "CT",
  "TCPMSS",
  "TPROXY",
  "CHECKSUM",
  "CLASSIFY",
  "TRACE",
]);

export default function hasValidFirewallRuleTarget(tokens) {
  let actions = 0;
  for (let index = 0; index < tokens.length; index += 1) {
    if (tokens[index] !== "-j") continue;
    actions += 1;
    if (!targets.has(tokens[index + 1])) return false;
    index += 1;
  }
  return actions === 1;
}
