import { expect, test, jest } from "@jest/globals";
jest.unstable_mockModule("node:child_process", () => ({
  execFile: (_file, _args, _opts, done) => done(null, { stdout: clean }),
}));
const { default: drift } = await import("../../../src/backend/availability/drift.mjs");
const revision = "a".repeat(40);
const current = { status: "succeeded", revision };
const clean = "# branch.oid " + revision + "\n";
test("separates checkout, desired and last successful revision", async () => {
  const read = (stdout, status = current) => drift("/lab", status, async () => ({ stdout }));
  expect(await read(clean)).toMatchObject({ state: "current", active: revision });
  expect((await read(clean + "1 M. test")).state).toBe("changed");
  expect((await read(clean, { revision: "b".repeat(40) })).state).toBe("changed");
  expect((await read(clean, {})).state).toBe("unknown");
  expect((await read("")).installed).toBeNull();
  expect(
    (
      await drift("/lab", {}, async () => {
        throw new Error();
      })
    ).state,
  ).toBe("unknown");
});

test("uses Git for the installed revision", async () =>
  expect((await drift("/lab", current)).installed).toBe(revision));
