export default function validateDnsZoneRequirements(file, soaCount, nameserverCount) {
  const errors = [];
  if (soaCount !== 1) errors.push(`FAIL ${file}: exactly one SOA record is required.`);
  if (nameserverCount < 1) errors.push(`FAIL ${file}: at least one NS record is required.`);
  return errors;
}
