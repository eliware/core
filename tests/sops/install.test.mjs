import { test, expect, jest } from "@jest/globals";
import fixture from "../../test-fixtures/credentials.mjs";
import install from "../../src/sops/install.mjs";

test("applies one generation and rejects stale credentials", () => {
  const f = fixture();
  expect(install(f)).toBe(true);
  expect(f.records.get("/root/.ssh/id_rsa")).toBe("synthetic");
  expect(f.modes.get("/root/.ssh/id_rsa")).toBe(0o600);
  expect(f.modes.get("/etc/kea/kea-api-password")).toBe(0o640);
  expect(install(f)).toBe(false);
  f.payload.generation = 0;
  expect(() => install(f)).toThrow("generation");
  f.payload.generation = 1;
  f.source += " ";
  expect(() => install(f)).toThrow("generation");
  f.policy.operator = "unrelated";
  expect(() => install(f)).toThrow("recipients");
});
test("resumes the same generation after interruption", () => {
  const f = fixture();
  const rename = f.fs.renameSync;
  f.fs.renameSync = jest
    .fn()
    .mockImplementationOnce(rename)
    .mockImplementationOnce(() => {
      throw new Error();
    });
  expect(() => install(f)).toThrow();
  f.fs.renameSync = rename;
  expect(install(f)).toBe(true);
  f.records.set("/etc/eliware/core/secret-state.json", "{}");
  expect(() => install(f)).toThrow("state");
});
test("rejects unexpected or invalid files before installation", () => {
  const f = fixture();
  f.payload.files.extra = "value";
  expect(() => install(f)).toThrow("list");
  f.policy.files.push("extra");
  expect(() => install(f)).toThrow("secret");
  const g = fixture();
  g.fs.lstatSync = () => ({
    uid: 0,
    mode: 0o600,
    nlink: 1,
    isDirectory: () => true,
    isFile: () => true,
    gid: 0,
  });
  g.fs.readFileSync = () => "null";
  expect(() => install(g)).toThrow("group");
});
