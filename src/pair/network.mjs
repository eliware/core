export default function validateNetworkPair(
  left,
  right,
  conntrack1 = "",
  conntrack2 = "",
  script1 = "",
  script2 = "",
  launcher1 = "",
  launcher2 = "",
  helper1 = "",
  helper2 = "",
) {
  const first = parseConntrack(conntrack1);
  const second = parseConntrack(conntrack2);
  const errors = [];
  if (
    !first ||
    !second ||
    first.local !== left.routerId ||
    first.peer !== right.routerId ||
    second.local !== right.routerId ||
    second.peer !== left.routerId
  ) {
    errors.push("Conntrackd peer addresses must match the reciprocal FRR router IDs.");
  }
  for (const [name, node, script, launcher, helper] of [
    ["first", left, script1, launcher1, helper1],
    ["second", right, script2, launcher2, helper2],
  ]) {
    const address = scriptAddress(script) ?? nodeAddress(launcher, helper);
    if (address === null) {
      errors.push(`FRR connected prefix helper is missing or invalid in the ${name} repository.`);
    } else if (!node.routerId || !/^10\.0\.0\.[1-2]$/u.test(node.routerId)) {
      errors.push(`FRR router ID in the ${name} repository is invalid.`);
    } else if (address !== "<router-id>/24" && address !== `${node.routerId}/24`) {
      errors.push(`FRR connected prefix on the ${name} repository must use its local router ID.`);
    }
  }
  return errors;
}

function scriptAddress(script) {
  const match = script.match(/^address="(10\.0\.0\.[1-2]\/24)"$/mu);
  if (match) return match[1];
  return script ? "<invalid-address>" : null;
}

function nodeAddress(launcher, helper) {
  if (
    !launcher.includes('from "../src/frr-connected-prefix.mjs"') ||
    !launcher.includes("main(process.argv.slice(2), system())") ||
    !helper.includes('readFileSync(new URL("../etc/frr/frr.conf", import.meta.url)') ||
    !helper.includes("10\\.0\\.0\\.[12]") ||
    !helper.includes('const address = id + "/24"') ||
    !helper.includes('host.run("ip", ["address", action, address, "dev", "enX0"])')
  )
    return null;
  return "<router-id>/24";
}

function parseConntrack(text) {
  const local = text.match(/^\s*IPv4_address\s+(\S+)/mu)?.[1];
  const peer = text.match(/^\s*IPv4_Destination_Address\s+(\S+)/mu)?.[1];
  return local && peer ? { local, peer } : null;
}
