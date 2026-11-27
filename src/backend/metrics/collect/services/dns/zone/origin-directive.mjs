export default function processDnsOriginDirective(line, origin) {
  const directive = line.match(/^\$ORIGIN\s+(\S+)/iu);
  return {
    origin: directive ? directive[1] : origin,
    isDirective: line.startsWith("$"),
  };
}
