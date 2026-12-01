import presentCliResult from "../result.mjs";

export default async function runPreflightCommand(cwd, { preflightCommand, output }) {
  return presentCliResult(output, await preflightCommand(cwd));
}
