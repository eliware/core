import parseWireGuardDump from "./wireguard/parser.mjs";

export default async function collectWireGuard({ run, now, timeoutMs }) {
  const { stdout } = await run("wg", ["show", "all", "dump"], { timeout: timeoutMs });
  return parseWireGuardDump(stdout, now);
}
