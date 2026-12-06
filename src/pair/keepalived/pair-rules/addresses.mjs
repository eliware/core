import parseVirtualAddresses from "../virtual-addresses.mjs";

export default function validateAddresses(name, first, second) {
  const errors = [];
  const addressesA = parseVirtualAddresses(first.body);
  if (addressesA.invalid.length) errors.push(`Keepalived ${name} has an invalid virtual address.`);
  if (!second) return errors;
  const addressesB = parseVirtualAddresses(second.body);
  if (addressesB.invalid.length) errors.push(`Keepalived ${name} has an invalid virtual address.`);
  if (
    first.id !== second.id ||
    JSON.stringify(addressesA.valid) !== JSON.stringify(addressesB.valid)
  )
    errors.push(`Keepalived ${name} must use matching VRIDs and virtual addresses.`);
  return errors;
}
