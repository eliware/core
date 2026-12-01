import readFirewallFieldValue from "./lookup.mjs";

export default function parseFirewallNetworkFields(args) {
  return {
    protocol: readFirewallFieldValue(args, ["-p", "--protocol"]),
    source: readFirewallFieldValue(args, ["-s", "--source"]),
    destination: readFirewallFieldValue(args, ["-d", "--destination"]),
  };
}
