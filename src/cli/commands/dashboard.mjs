import { resolve } from "node:path";
import target from "../../access/target.mjs";
import credential from "../../access/credential.mjs";
import dashboard from "../../access/dashboard.mjs";
import snapshot from "../snapshot.mjs";
import statusText from "../status-text.mjs";

export default async function dashboardCommand(
  parsed,
  { cwd, output },
  { inspect = target, load = credential, send = dashboard } = {},
) {
  const { json, repositoryPath = ".", componentId } = parsed;
  let router = null;
  const fail = (error) => {
    const code = error === "component" ? 2 : 1;
    const result = { ok: false, router, error };
    output.value(json ? JSON.stringify(result) : "Dashboard query failed (" + error + ").");
    return code;
  };
  let stage = "untrusted";
  try {
    if (process.env.NODE_DEBUG) throw new Error();
    const root = resolve(cwd, repositoryPath);
    const config = inspect(root);
    router = config.router;
    const token = load(root, config);
    stage = "unavailable";
    const response = await send(config, token);
    if (response.error) return fail(response.error);
    stage = "invalid";
    const value = snapshot(response.value, componentId);
    if (value.error) return fail(value.error);
    if (json) output.value(JSON.stringify(value));
    else output.lines(statusText(value));
    return value.status === "healthy" ? 0 : 1;
  } catch {
    return fail(stage);
  }
}
