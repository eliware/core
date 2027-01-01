import { test, expect, jest } from "@jest/globals";
import Fastify from "fastify";
import routes from "../../src/access/routes.mjs";
import register from "../../src/backend/audit-output.mjs";
import fixture from "../../test-fixtures/access.mjs";
import enforce from "../../src/backend/enforcing.mjs";
test("checks the router permission before inspecting an approved checkout", async () => {
  const server = Fastify();
  const { target, router, scope, authorization, policy, entry, token } = fixture();
  const inspect = jest.fn(() => target);
  let enforcing = "1";
  routes(server, {
    repositoryPath: "/eliware/" + router,
    host: router,
    read: () => policy,
    inspect,
    check: () => enforce("access", () => enforcing),
    matchesPeerToken: () => false,
  });
  const logs = [];
  const stop = register((line) => logs.push(JSON.parse(line)));
  try {
    const send = (extra = {}, auth = authorization) =>
      server.inject({
        method: "POST",
        url: "/api/cli/access",
        headers: { authorization: auth },
        payload: { router, scope, revision: target.revision, ...extra },
      });
    for (const extra of [
      { scope: "deploy" },
      { router: "router-b" },
      { command: token },
      { path: "../../etc/eliware/age/identity.txt" },
      { scope: "decrypt" },
    ])
      expect((await send(extra)).statusCode).toBe(403);
    expect((await send({}, "Bearer wrong")).statusCode).toBe(403);
    enforcing = "0";
    expect((await send()).statusCode).toBe(403);
    expect(inspect).not.toHaveBeenCalled();
    enforcing = "1";
    expect((await send({ revision: "b".repeat(40) })).statusCode).toBe(409);
    expect((await send()).json()).toEqual({ ok: true, scope, router, revision: target.revision });
    expect(logs.at(-1)).toMatchObject({
      caller: "operator",
      target: router,
      operation: "access-read",
      result: "allowed",
    });
    entry.revoked = true;
    expect((await send()).statusCode).toBe(403);
    expect(JSON.stringify(logs)).not.toContain(token);
    expect(JSON.stringify(logs)).not.toContain("identity.txt");
  } finally {
    stop();
    await server.close();
  }
});
