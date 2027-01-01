import { createHash } from "node:crypto";
export default function fixture() {
  const router = "router-a";
  const token = "cli." + router + "." + "x".repeat(43);
  const entry = {
    caller: "operator",
    expires: Date.now() + 60000,
    revoked: false,
    digest: createHash("sha256").update(token).digest("hex"),
  };
  const policy = { router, tokens: [entry] };
  const target = { router, origin: "https://router-a.example", revision: "a".repeat(40) };
  return {
    entry,
    policy,
    target,
    token,
    authorization: "Bearer " + token,
    router,
    scope: "read",
    peer: () => false,
  };
}
