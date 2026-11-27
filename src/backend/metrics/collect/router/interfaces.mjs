import summarizeInterfaces from "../../interfaces.mjs";

export default async function collectInterfaces({ run, timeoutMs }) {
  const { stdout } = await run("ip", ["-j", "-s", "address", "show"], { timeout: timeoutMs });
  return summarizeInterfaces(JSON.parse(stdout));
}
