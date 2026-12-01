import parseArguments from "./arguments.mjs";
import createCliOutput from "./output.mjs";
import formatCliError from "./error-output.mjs";
import writeHelp from "../help.mjs";
import preflight from "../preflight.mjs";
import compare from "../compare.mjs";
import loadServiceCatalog from "../service-catalog/load.mjs";
import checkCatalogStatus from "./status.mjs";
import reloadCatalogComponents from "./reload.mjs";
import runSystemCommand from "./system-command.mjs";
import runCatalogCommand from "./commands/catalog.mjs";
import runPreflightCommand from "./commands/preflight.mjs";
import runStatusCommand from "./commands/status.mjs";
import runReloadCommand from "./commands/reload.mjs";
import runCompareCommand from "./commands/compare.mjs";
import presentCliResult from "./result.mjs";

export default async function runCli(
  args,
  {
    version,
    write = console.log,
    cwd = process.cwd(),
    preflightCommand = preflight,
    compareCommand = compare,
    catalogCommand = loadServiceCatalog,
    statusCommand = checkCatalogStatus,
    reloadCommand = reloadCatalogComponents,
    systemCommand = runSystemCommand,
  },
) {
  const output = createCliOutput(write);
  const parsed = parseArguments(args);
  if (parsed.type === "help") {
    writeHelp(output.write);
    return 0;
  }
  if (parsed.type === "version") {
    output.value(version);
    return 0;
  }

  if (parsed.type === "preflight") {
    return runPreflightCommand(cwd, { preflightCommand, output });
  }

  if (parsed.type === "catalog") {
    const result = runCatalogCommand(cwd, catalogCommand);
    return presentCliResult(output, result);
  }

  if (["status", "reload"].includes(parsed.type)) {
    const command = parsed.type === "status" ? runStatusCommand : runReloadCommand;
    const operation = parsed.type === "status" ? { statusCommand } : { reloadCommand };
    const result = await command(parsed, { cwd, catalogCommand, systemCommand, ...operation });
    return presentCliResult(output, result);
  }

  if (parsed.type === "compare") {
    const result = await runCompareCommand(parsed, { cwd, compareCommand });
    return presentCliResult(output, result);
  }

  if (parsed.type === "invalid") {
    output.value(formatCliError("invalid", parsed.command));
    return 2;
  }

  output.value(formatCliError("unknown", parsed.argument));
  return 2;
}
