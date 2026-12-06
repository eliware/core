export default function isSpecialIpv4([first, second, third, fourth]) {
  return (
    (first === 192 && second === 0 && third === 0 && fourth !== 9 && fourth !== 10) ||
    (first === 192 && second === 88 && third === 99) ||
    (first === 198 && (second === 18 || second === 19))
  );
}
