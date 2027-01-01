import { resolve } from "node:path";
import parseOperationArguments from "../cli/operation-arguments.mjs";
import validScope from "./scope.mjs";
import target from "./target.mjs";
import credential from "./credential.mjs";
import request from "./request.mjs";
export default async function access(
  args,
  { cwd, write },
  { inspect = target, load = credential, send = request } = {},
) {
  const {
    componentId: scope = "read",
    repositoryPath = ".",
    error,
  } = parseOperationArguments(args);
  const fail = (reason, code = 1) => {
    write(JSON.stringify({ ok: false, error: reason }));
    return code;
  };
  if (error || !validScope(scope)) return fail("arguments", 2);
  let stage = "untrusted";
  try {
    if (process.env.NODE_DEBUG) throw new Error("Disable debug output.");
    const root = resolve(cwd, repositoryPath);
    const router = inspect(root);
    const token = load(root, router);
    stage = "unavailable";
    const result = await send(router, scope, token);
    if (result.error) return fail(result.error);
    write(JSON.stringify(result));
    return 0;
  } catch {
    return fail(stage);
  }
}
