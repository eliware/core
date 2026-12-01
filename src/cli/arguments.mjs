import parseOperationArguments from "./operation-arguments.mjs";
import parseCommandArguments from "./command/arguments.mjs";

export default function parseArguments(args) {
  const command = parseCommandArguments(args);
  if (command) return command;

  if (args[0] === "status" || args[0] === "reload") {
    const parsed = parseOperationArguments(args.slice(1));
    return parsed.error ? { type: "invalid", command: args[0] } : { type: args[0], ...parsed };
  }

  return { type: "unknown", argument: args[0] };
}
