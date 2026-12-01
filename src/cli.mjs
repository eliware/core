import dispatchCliCommand from "./cli/dispatch.mjs";

export default function runCli(args, options) {
  return dispatchCliCommand(args, options);
}
