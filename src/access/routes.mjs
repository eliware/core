import { hostname } from "node:os";
import authorize from "./authorize.mjs";
import readPolicy from "./policy.mjs";
import target from "./target.mjs";
import validScope from "./scope.mjs";
import audit from "../backend/audit.mjs";
import enforcing from "../backend/enforcing.mjs";

export default function registerAccess(
  server,
  {
    repositoryPath,
    matchesPeerToken,
    webhookSecret,
    host = hostname().split(".")[0],
    read = readPolicy,
    inspect = target,
    check = enforcing,
  },
) {
  server.post("/api/cli/access", async (request, reply) => {
    reply.header("Cache-Control", "no-store");
    let caller = "anonymous";
    let operation = "access";
    const finish = (code, result, data = {}) => {
      audit(caller, operation, host, result);
      return reply
        .code(code)
        .send(code === 200 ? { ok: true, ...data } : { ok: false, error: result });
    };
    try {
      const { scope, router, revision, ...extra } = request.body;
      if (
        request.url !== "/api/cli/access" ||
        Object.keys(extra).length ||
        !validScope(scope) ||
        router !== host ||
        repositoryPath !== "/eliware/" + host
      )
        return finish(403, "denied");
      operation = "access-" + scope;
      const auth = authorize({
        policy: read(),
        authorization: request.headers.authorization,
        router,
        scope,
        peer: matchesPeerToken,
        webhook: webhookSecret,
      });
      caller = auth.caller;
      if (!auth.allowed) return finish(403, "denied");
      check("access");
      const current = inspect(repositoryPath);
      if (current.router !== host || current.revision !== revision) return finish(409, "stale");
      return finish(200, "allowed", { router, revision, scope });
    } catch {
      return finish(403, "denied");
    }
  });
}
