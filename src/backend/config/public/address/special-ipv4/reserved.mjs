export default function isReservedIpv4([first]) {
  return first === 0 || first === 127 || first >= 224;
}
