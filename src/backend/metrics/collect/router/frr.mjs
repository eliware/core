import summarizeFrr from "../../frr.mjs";

export default async function collectFrr({ run, timeoutMs }) {
  const [summary, routes] = await Promise.all([
    run("vtysh", ["-c", "show bgp summary json"], { timeout: timeoutMs }),
    run("vtysh", ["-c", "show ip route json"], { timeout: timeoutMs }),
  ]);
  return summarizeFrr(summary.stdout, routes.stdout);
}
