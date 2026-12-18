import validateSubnets from "./kea/subnets.mjs";
import validateDdnsService from "./kea/ddns.mjs";
import validateControlAgentService from "./kea/control-agent.mjs";

const services = new Map([
  ["kea-dhcp4.conf", "Dhcp4"],
  ["kea-dhcp6.conf", "Dhcp6"],
  ["kea-dhcp-ddns.conf", "DhcpDdns"],
  ["kea-ctrl-agent.conf", "Control-agent"],
]);

export default function validateKea(file, config) {
  const section = services.get(file.split("/").at(-1));
  const body = config?.[section];
  if (!section || !body || Object.keys(config).length !== 1)
    return ["expected one matching Kea service object"];
  const errors = [];
  if (!Array.isArray(body.loggers) || body.loggers.length === 0)
    errors.push("loggers must be a nonempty array");
  if (section === "Dhcp4" || section === "Dhcp6") {
    const version = section.slice(-1);
    if (!Array.isArray(body[`subnet${version}`]) || body[`subnet${version}`].length === 0)
      errors.push(`subnet${version} must be a nonempty array`);
    if (!Array.isArray(body["interfaces-config"]?.interfaces))
      errors.push("interfaces-config.interfaces must be an array");
    if (!body["lease-database"]?.type) errors.push("lease-database.type is required");
    if (Array.isArray(body[`subnet${version}`]))
      errors.push(...validateSubnets(body[`subnet${version}`], version));
  }
  if (section === "DhcpDdns") errors.push(...validateDdnsService(body));
  if (section === "Control-agent") errors.push(...validateControlAgentService(body));
  return errors;
}
