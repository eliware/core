import { test, expect, jest } from "@jest/globals";
import fixture from "../../test-fixtures/credentials.mjs";
import deploy from "../../src/sops/deploy.mjs";

test("checks the approved revision and isolates SOPS input", () => {
  const f = fixture();
  const run = jest.fn((command, args) =>
    command.endsWith("sops") ? f.decrypt() : args[2] === "show" ? f.source : f.revision,
  );
  const options = { ...f, run, uid: 0 };
  const apply = () => deploy("/eliware/a", f.revision, options);
  expect(apply()).toBe(true);
  expect(apply()).toBe(false);
  expect(JSON.stringify(run.mock.calls)).not.toContain("synthetic");
  run.mockReturnValueOnce("other");
  expect(apply).toThrow("approved secrets");
  run.mockReturnValueOnce(f.revision).mockReturnValueOnce("bad");
  expect(apply).toThrow("approved secrets");
  options.uid = 1;
  expect(apply).toThrow("approved secrets");
});

test("keeps the existing setup until migration", () => {
  expect(deploy("/router/fixture", "a".repeat(40))).toBe(false);
});
