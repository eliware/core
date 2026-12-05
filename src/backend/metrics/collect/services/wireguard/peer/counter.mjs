const maximumCounter = 18_446_744_073_709_551_615n;
const maximumSafeNumber = BigInt(Number.MAX_SAFE_INTEGER);

export default function parseWireGuardPeerCounter(value) {
  if (typeof value !== "string" || !/^\d+$/u.test(value)) return null;
  const counter = BigInt(value);
  if (counter > maximumCounter) return null;
  return counter <= maximumSafeNumber ? Number(counter) : counter.toString();
}
