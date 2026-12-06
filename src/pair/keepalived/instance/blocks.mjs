export default function findInstanceBlockEnd(source, start) {
  let depth = 1;
  let end = start;
  while (depth > 0 && end < source.length) {
    if (source[end] === "{") depth += 1;
    if (source[end] === "}") depth -= 1;
    end += 1;
  }
  return depth === 0 ? end : null;
}
