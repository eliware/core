import parseIpv4Octets from "./ipv4-octets.mjs";

export default function isPublicIpv4(host) {
  const [first, second, third, fourth] = parseIpv4Octets(host);
  return !(
    first === 0 ||
    first === 10 ||
    first === 127 ||
    (first === 100 && second >= 64 && second <= 127) ||
    (first === 169 && second === 254) ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 &&
      second === 0 &&
      (third === 2 || (third === 0 && fourth !== 9 && fourth !== 10))) ||
    (first === 192 && (second === 168 || (second === 88 && third === 99))) ||
    (first === 198 && (second === 18 || second === 19 || (second === 51 && third === 100))) ||
    (first === 203 && second === 0 && third === 113) ||
    first >= 224
  );
}
