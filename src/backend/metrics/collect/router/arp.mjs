import summarizeNeighbors from "../../neighbors.mjs";

export default async function collectArp({ run, timeoutMs }) {
  const { stdout } = await run("ip", ["-4", "-j", "neigh", "show"], { timeout: timeoutMs });
  return summarizeNeighbors(JSON.parse(stdout));
}
