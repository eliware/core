export default function convertMappedIpv4(host) {
  if (!host.startsWith("::ffff:")) return null;
  const mapped = host.slice("::ffff:".length);
  if (mapped.includes(".")) return mapped;
  const [high, low] = mapped.split(":").map((part) => parseInt(part, 16));
  return [high >> 8, high & 255, low >> 8, low & 255].join(".");
}
