import parseOperationArguments from "./operation-arguments.mjs";
import parseCommandArguments from "./command/arguments.mjs";

export default function parseArguments(args) {
  const command = parseCommandArguments(args);
  if (command) return command;

  if (args[0] === "status") {
    const rest = args.slice(1);
    const flags = rest.filter((arg) => arg === "--local" || arg === "--json");
    const parsed = parseOperationArguments(rest.filter((arg) => !flags.includes(arg)));
    const options = {};
    if (flags.includes("--json")) options.json = true;
    if (flags.includes("--local")) options.local = true;
    if (
      parsed.error ||
      new Set(flags).size !== flags.length ||
      rest.some((arg, index) => arg === "--repo" && flags.includes(rest[index + 1]))
    )
      return { type: "invalid", command: "status", ...options };
    return { type: "status", ...parsed, ...options };
  }
  if (args[0] === "reload") {
    const parsed = parseOperationArguments(args.slice(1));
    return parsed.error ? { type: "invalid", command: args[0] } : { type: args[0], ...parsed };
  }

  return { type: "unknown", argument: args[0] };
}
