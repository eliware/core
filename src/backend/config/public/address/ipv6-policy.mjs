export default function isPublicIpv6Policy(host) {
  const [firstPart, secondPart] = host.split(":");
  const first = Number.parseInt(firstPart || "0", 16);
  const second = Number.parseInt(secondPart || "0", 16);
  const isGlobalUnicast = first >= 0x2000 && first < 0x4000;
  const isIetfProtocolAssignment = first === 0x2001 && second < 0x0200;
  const isSixToFourAddress = first === 0x2002;
  const isDocumentationAddress = first === 0x2001 && second === 0x0db8;
  const isDocumentationRange = first === 0x3fff && second < 0x1000;
  return (
    isGlobalUnicast &&
    !isIetfProtocolAssignment &&
    !isSixToFourAddress &&
    !isDocumentationAddress &&
    !isDocumentationRange
  );
}
