import { test, jest, expect } from "@jest/globals";
import command from "../../../src/cli/commands/dashboard.mjs";
import fixture from "../../../test-fixtures/dashboard.mjs";
test("selects each checkout and respects an explicit repository", async () => {
  const output = { value: jest.fn(), lines: jest.fn() };
  const inspect = (path) => fixture(path.split("/").at(-1));
  const load = jest.fn(() => "synthetic");
  const send = jest.fn(async (value) => ({ value }));
  for (const [cwd, repositoryPath, router] of [
    ["/core1", undefined, "core1"],
    ["/core2", undefined, "core2"],
    ["/core1", "../core2", "core2"],
  ]) {
    output.value.mockClear();
    expect(
      await command({ repositoryPath, json: true }, { cwd, output }, { inspect, load, send }),
    ).toBe(0);
    expect(output.value).toHaveBeenCalledTimes(1);
    expect(JSON.parse(output.value.mock.calls[0][0])).toMatchObject({
      router,
      observedAt: fixture().observedAt,
    });
  }
  const run = (parsed = {}) => command(parsed, { cwd: "/core1", output }, { inspect, load, send });
  expect(await run()).toBe(0);
  expect(await run({ componentId: "missing" })).toBe(2);
  send
    .mockResolvedValueOnce({ value: { ...fixture(), health: null } })
    .mockResolvedValueOnce({ value: {} })
    .mockResolvedValueOnce({ error: "denied" });
  for (let i = 0; i < 3; i++) expect(await run()).toBe(1);
  for (const code of ["ETIMEDOUT", "ECONNREFUSED"]) {
    send.mockRejectedValueOnce(new Error(code + " synthetic"));
    expect(await run({ json: true })).toBe(1);
    expect(JSON.parse(output.value.mock.calls.at(-1)[0]).error).toBe("unavailable");
  }
  expect(JSON.stringify(output.value.mock.calls)).not.toContain("synthetic");
  expect(await command({ json: true }, { cwd: "/no-such-router", output })).toBe(1);
});
test("blocks HTTP debug logs before loading credentials", async () => {
  const previous = process.env.NODE_DEBUG;
  try {
    process.env.NODE_DEBUG = "http";
    const inspect = jest.fn();
    expect(await command({}, { output: { value: jest.fn() } }, { inspect })).toBe(1);
    expect(inspect).not.toHaveBeenCalled();
  } finally {
    if (previous === undefined) delete process.env.NODE_DEBUG;
    else process.env.NODE_DEBUG = previous;
  }
});
