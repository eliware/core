export default function isValidWireGuardMark(value) {
  return /^(?:off|0x[0-9a-f]+)$/iu.test(value);
}
