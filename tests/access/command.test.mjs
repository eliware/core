import { test, jest, expect } from "@jest/globals";
import access from "../../src/access/command.mjs";
import fixture from "../../test-fixtures/access.mjs";
test("reports fixed errors without credentials or paths", async () => {
  const f = fixture();
  const options = { cwd: "/work", write: jest.fn() };
  const send = jest
    .fn()
    .mockResolvedValueOnce({ ok: true })
    .mockResolvedValueOnce({ error: "denied" })
    .mockRejectedValue(new Error(f.token));
  const run = (args) =>
    access(args, options, { inspect: () => f.target, load: () => f.token, send });
  expect(await access(["--repo"], options)).toBe(2);
  expect(await run([f.token])).toBe(2);
  expect(await run(["--repo", "a", "--repo", "b"])).toBe(2);
  expect(await run([])).toBe(0);
  expect(send.mock.calls[0][1]).toBe("read");
  expect(await run(["deploy", "--repo", "a"])).toBe(1);
  expect(await run(["maintenance"])).toBe(1);
  expect(JSON.stringify(options.write.mock.calls)).not.toContain(f.token);
});
test("blocks debug output before reading credentials", async () => {
  const previous = process.env.NODE_DEBUG;
  const load = jest.fn();
  try {
    process.env.NODE_DEBUG = "http";
    expect(await access([], { write: jest.fn() }, { load })).toBe(1);
    expect(load).not.toHaveBeenCalled();
  } finally {
    if (previous === undefined) delete process.env.NODE_DEBUG;
    else process.env.NODE_DEBUG = previous;
  }
});
