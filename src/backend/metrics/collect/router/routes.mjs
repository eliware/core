import summarizeRoutes from "../../routes.mjs";

export default async function collectRoutes({ run, timeoutMs }) {
  const { stdout } = await run("ip", ["-j", "route", "show", "table", "all"], {
    timeout: timeoutMs,
  });
  return summarizeRoutes(JSON.parse(stdout));
}
