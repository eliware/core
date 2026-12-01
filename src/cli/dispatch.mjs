import parseArguments from "./arguments.mjs";
import createCliOutput from "./output.mjs";
import writeHelp from "../help.mjs";
import preflight from "../preflight.mjs";
import compare from "../compare.mjs";
import loadServiceCatalog from "../service-catalog/load.mjs";
import checkCatalogStatus from "./status.mjs";
import reloadCatalogComponents from "./reload.mjs";
import runSystemCommand from "./system-command.mjs";
import dispatchCliCommand from "./command/dispatch.mjs";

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

  return dispatchCliCommand(parsed, {
    output,
    cwd,
    preflightCommand,
    compareCommand,
    catalogCommand,
    statusCommand,
    reloadCommand,
    systemCommand,
  });
}
