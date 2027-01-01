export default function parseCommandArguments(args) {
  if (args.length === 0 || (args.length === 1 && args[0] === "--help")) {
    return { type: "help" };
  }

  if (args.length === 1 && args[0] === "--version") return { type: "version" };
  if (args.length === 1 && args[0] === "preflight") return { type: "preflight" };
  if (args.length === 1 && args[0] === "catalog") return { type: "catalog" };

  if (args[0] === "manifest" || args[0] === "bootstrap") {
    const modes = args[0] === "bootstrap" ? ["plan"] : ["validate", "plan", "adopt"];
    return args.length === 2 && modes.includes(args[1])
      ? { type: "manifest", mode: args[1] }
      : { type: "invalid", command: args[0] };
  }
  if (args.length === 2 && args[0] === "compare" && args[1].length > 0) {
    return { type: "compare", partnerRepo: args[1] };
  }

  return null;
}
