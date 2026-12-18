import { isIP } from "node:net";
import parseFrrConfiguration from "./frr/parser.mjs";

export default function validateFrr(file, text) {
  const parsed = parseFrrConfiguration(text);
  const errors = [];
  for (const statement of parsed.statements) {
    const { line, type } = statement;
    if (type === "router") {
      if (statement.duplicate) errors.push(`FAIL ${file}:${line}: duplicate BGP router section.`);
    } else if (type === "router-id") {
      if (isIP(statement.address) !== 4)
        errors.push(`FAIL ${file}:${line}: router ID must be an IPv4 address.`);
    } else if (type === "neighbor") {
      if (!statement.address || !isIP(statement.address))
        errors.push(`FAIL ${file}:${line}: invalid neighbor statement.`);
      else if (
        statement.command === "remote-as" &&
        (!/^\d+$/u.test(statement.value ?? "") || Number(statement.value) > 4294967295)
      )
        errors.push(`FAIL ${file}:${line}: remote-as must be a valid ASN.`);
      else if (
        statement.command === "weight" &&
        (!statement.addressFamily ||
          !/^\d+$/u.test(statement.value ?? "") ||
          Number(statement.value) > 65535)
      )
        errors.push(
          `FAIL ${file}:${line}: weight must be within an IPv4 address family and between 0 and 65535.`,
        );
    } else if (type === "network") {
      const match = statement.value.match(/^network\s+([^/\s]+)\/(\d+)$/u);
      if (!match || isIP(match[1]) !== 4 || Number(match[2]) > 32)
        errors.push(`FAIL ${file}:${line}: network must use IPv4 CIDR notation.`);
    } else if (type === "unknown") errors.push(`FAIL ${file}:${line}: unknown FRR statement.`);
  }
  if (!parsed.bgp) errors.push(`FAIL ${file}: router bgp section is required.`);
  if (!parsed.routerIdPresent) errors.push(`FAIL ${file}: BGP router ID is required.`);
  if (parsed.neighborCount === 0)
    errors.push(`FAIL ${file}: at least one BGP neighbor is required.`);
  return errors;
}
