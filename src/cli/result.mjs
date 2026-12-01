export default function presentCliResult(output, result) {
  output.lines(result.lines);
  return result.usageError ? 2 : result.ok ? 0 : 1;
}
