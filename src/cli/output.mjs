export default function createCliOutput(write) {
  return {
    write,
    value: (value) => write(value),
    lines: (lines) => lines.forEach((line) => write(line)),
  };
}
