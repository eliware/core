export default function parseHaproxyDirective(value, line) {
  const [name, ...argumentsList] = value.split(/\s+/u);
  return { value, line, name, arguments: argumentsList };
}
