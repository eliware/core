import { test, expect } from "@jest/globals";
import authorize from "../../src/access/authorize.mjs";
import fixture from "../../test-fixtures/access.mjs";
test("checks expiry, revocation, rotation and permission boundaries", () => {
  const f = fixture();
  expect(authorize(f).allowed).toBe(true);
  for (const scope of ["deploy", "maintenance", "recovery"]) {
    expect(authorize({ ...f, scope }).allowed).toBe(false);
    f.entry.scopes = [scope];
    expect(authorize({ ...f, scope }).allowed).toBe(true);
    expect(authorize(f).allowed).toBe(false);
  }
  f.entry.scopes = ["read"];
  f.entry.revoked = true;
  expect(authorize(f).allowed).toBe(false);
  f.entry.revoked = false;
  expect(authorize({ ...f, now: f.entry.expires }).allowed).toBe(false);
  f.entry.caller = "../secret";
  expect(() => authorize(f)).toThrow("caller");
  f.entry.digest = "0".repeat(64);
  expect(() => authorize(f)).toThrow("Unknown");
});
test("rejects ambiguous credentials, peer credentials and webhook credentials", () => {
  const f = fixture();
  for (const patch of [
    { peer: () => true },
    { webhook: f.token },
    { router: "other" },
    { authorization: "Bearer invalid" },
    { authorization: null },
  ]) {
    expect(() => authorize({ ...f, ...patch })).toThrow("credential");
  }
  f.policy.tokens.push(f.entry);
  expect(() => authorize(f)).toThrow("Unknown");
});
