import { createHash, timingSafeEqual } from "node:crypto";
import validScope from "./scope.mjs";
export default function authorize({
  policy,
  authorization,
  router,
  scope,
  peer,
  webhook,
  now = Date.now(),
}) {
  if (
    typeof authorization !== "string" ||
    !/^Bearer cli\.[a-z][a-z0-9-]{0,62}\.[A-Za-z0-9_-]{43}$/u.test(authorization) ||
    authorization.split(".")[1] !== router ||
    policy.router !== router ||
    peer(authorization) ||
    authorization === "Bearer " + webhook
  )
    throw new Error("Invalid credential.");
  const digest = createHash("sha256").update(authorization.slice(7)).digest();
  const matches = policy.tokens.filter(
    (entry) =>
      typeof entry.digest === "string" &&
      /^[a-f0-9]{64}$/u.test(entry.digest) &&
      timingSafeEqual(digest, Buffer.from(entry.digest, "hex")),
  );
  if (matches.length !== 1) throw new Error("Unknown credential.");
  const { caller, expires, revoked, scopes = ["read"] } = matches[0];
  if (typeof caller !== "string" || !/^[a-z][a-z0-9-]{0,31}$/u.test(caller))
    throw new Error("Invalid caller.");
  const allowed =
    revoked === false &&
    Number.isSafeInteger(expires) &&
    expires > now &&
    Array.isArray(scopes) &&
    scopes.every(validScope) &&
    scopes.includes(scope);
  return { caller, allowed };
}
