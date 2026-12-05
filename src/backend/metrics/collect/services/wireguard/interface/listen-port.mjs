export default function isValidWireGuardListenPort(value) {
  const port = Number(value);
  return (
    value === "off" ||
    value === "0" ||
    (/^\d+$/u.test(value) && Number.isSafeInteger(port) && port > 0 && port <= 65_535)
  );
}
