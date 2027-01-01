import manifestCommand from "../commands/manifest.mjs";
import formatCliError from "../error-output.mjs";
import runCatalogCommand from "../commands/catalog.mjs";
import runPreflightCommand from "../commands/preflight.mjs";
import runStatusCommand from "../commands/status.mjs";
import runReloadCommand from "../commands/reload.mjs";
import runCompareCommand from "../commands/compare.mjs";
import presentCliResult from "../result.mjs";

export default async function dispatchCliCommand(parsed, options) {
  const {
    output,
    cwd,
    catalogCommand,
    systemCommand,
    statusCommand,
    reloadCommand,
    compareCommand,
  } = options;
  if (parsed.type === "manifest") return manifestCommand(parsed.mode, options);
  if (parsed.type === "preflight")
    return runPreflightCommand(cwd, { preflightCommand: options.preflightCommand, output });
  if (parsed.type === "catalog")
    return presentCliResult(output, runCatalogCommand(cwd, catalogCommand));
  if (parsed.type === "status")
    return presentCliResult(
      output,
      await runStatusCommand(parsed, { cwd, catalogCommand, systemCommand, statusCommand }),
    );
  if (parsed.type === "reload")
    return presentCliResult(
      output,
      await runReloadCommand(parsed, { cwd, catalogCommand, systemCommand, reloadCommand }),
    );
  if (parsed.type === "compare")
    return presentCliResult(output, await runCompareCommand(parsed, { cwd, compareCommand }));
  if (parsed.type === "invalid") {
    output.value(formatCliError("invalid", parsed.command));
    return 2;
  }
  output.value(formatCliError("unknown", parsed.argument));
  return 2;
}
