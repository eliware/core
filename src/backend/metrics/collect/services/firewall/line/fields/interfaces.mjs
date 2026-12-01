import readFirewallFieldValue from "./lookup.mjs";

export default function parseFirewallInterfaceFields(args) {
  return {
    input: readFirewallFieldValue(args, ["-i", "--in-interface"]),
    output: readFirewallFieldValue(args, ["-o", "--out-interface"]),
  };
}
