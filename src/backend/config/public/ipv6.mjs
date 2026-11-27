import isPublicIpv4 from "./ipv4.mjs";

export default function isPublicIpv6(host) {
  if (host.startsWith("::ffff:")) {
    const mapped = host.slice("::ffff:".length);
    if (mapped.includes(".")) return isPublicIpv4(mapped);
    const [high, low] = mapped.split(":").map((part) => parseInt(part, 16));
    const address = [high >> 8, high & 255, low >> 8, low & 255].join(".");
    return isPublicIpv4(address);
  }
  const [firstPart, secondPart] = host.split(":");
  const first = Number.parseInt(firstPart || "0", 16);
  const second = Number.parseInt(secondPart || "0", 16);
  const isGlobalUnicast = first >= 0x2000 && first < 0x4000;
  const isIetfProtocolAssignment = first === 0x2001 && second < 0x0200;
  const isDocumentationAddress = first === 0x2001 && second === 0x0db8;
  const isDocumentationRange = first === 0x3fff && second < 0x1000;
  return (
    isGlobalUnicast && !isIetfProtocolAssignment && !isDocumentationAddress && !isDocumentationRange
  );
}
