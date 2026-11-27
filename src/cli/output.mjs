import formatCliError from "./error-output.mjs";
import writeHelp from "../help.mjs";

export default function createCliOutput(write) {
  return {
    help: () => writeHelp(write),
    value: (value) => write(value),
    lines: (lines) => lines.forEach((line) => write(line)),
    error: (type, value) => write(formatCliError(type, value)),
  };
}
