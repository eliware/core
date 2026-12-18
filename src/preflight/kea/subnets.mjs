import { isIP } from "node:net";
import isPoolWithinSubnet from "./pool-ranges.mjs";

export default function validateSubnets(subnets, version) {
  const errors = [];
  const ids = new Set();
  for (const subnet of subnets) {
    if (!subnet || typeof subnet !== "object" || Array.isArray(subnet)) {
      errors.push(`subnet${version} must be an object`);
      continue;
    }
    if (!Number.isInteger(subnet.id) || subnet.id < 1 || ids.has(subnet.id))
      errors.push(`subnet${version} IDs must be unique positive integers`);
    ids.add(subnet.id);
    const [address, prefix, ...extra] = String(subnet.subnet ?? "").split("/");
    const bits = Number(prefix);
    if (
      extra.length > 0 ||
      !/^\d+$/u.test(prefix ?? "") ||
      isIP(address) !== Number(version) ||
      !Number.isInteger(bits) ||
      bits < 0 ||
      bits > (version === "4" ? 32 : 128)
    )
      errors.push(`subnet${version} has an invalid network prefix`);
    if (subnet.pools && !Array.isArray(subnet.pools))
      errors.push(`subnet${version} pools must be an array`);
    for (const pool of Array.isArray(subnet.pools) ? subnet.pools : [])
      if (typeof pool?.pool !== "string" || !isPoolWithinSubnet(pool.pool, version, subnet.subnet))
        errors.push(`subnet${version} pool must define a start and end address`);
  }
  return errors;
}
