import ha from "../ha/command.mjs";
import election from "../election/check.mjs";
import routing from "../routing/command.mjs";
import transition from "../transition/command.mjs";
import dhcp from "../dhcp/command.mjs";
import route from "../wan/route.mjs";
import enroll from "../access/enroll.mjs";
import access from "../access/command.mjs";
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
  if (args[0] === "ha") return ha(args.slice(1), { write, run: systemCommand });
  if (args[0] === "election") return election(args.slice(1), { write, run: systemCommand });
  if (args[0] === "routing") return routing(args.slice(1), { write });
  if (args[0] === "transition") return transition(args.slice(1), { write });
  if (args[0] === "dhcp") return dhcp(args.slice(1), { run: systemCommand, write });
  if (args[0] === "route") return route(args.slice(1), { run: systemCommand, write });
  if (args[0] === "enroll") return enroll(args.slice(1), { cwd, write });
  if (args[0] === "access") return access(args.slice(1), { cwd, write });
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
