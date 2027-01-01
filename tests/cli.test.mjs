import { expect, test, jest } from "@jest/globals";
import runCli from "../src/cli.mjs";

test("reports an unknown argument and returns the usage error code", async () => {
  const write = jest.fn();
  expect(await runCli(["--unknown"], { version: "9.0.0", write })).toBe(2);
  expect(write).toHaveBeenCalledWith("Unknown argument: --unknown");
});

test("writes an unknown argument through the default output", async () => {
  const write = jest.spyOn(console, "log").mockImplementation(() => {});

  expect(await runCli(["--unknown"], { version: "9.0.0" })).toBe(2);
  expect(write).toHaveBeenCalledWith("Unknown argument: --unknown");

  write.mockRestore();
});

test("rejects extra arguments after a supported option", async () => {
  const write = jest.fn();
  expect(await runCli(["--version", "extra"], { version: "9.0.0", write })).toBe(2);
  expect(write).toHaveBeenCalledWith("Unknown argument: --version");
});

test.each([
  [{ ok: true, lines: ["PASS preflight"] }, 0],
  [{ ok: false, lines: ["FAIL config"] }, 1],
])("maps preflight result %j to its exit code", async (result, exitCode) => {
  const write = jest.fn();
  const preflightCommand = jest.fn().mockResolvedValue(result);
  expect(await runCli(["preflight"], { version: "1", cwd: "repo", write, preflightCommand })).toBe(
    exitCode,
  );
  expect(preflightCommand).toHaveBeenCalledWith("repo");
  expect(write).toHaveBeenCalledWith(result.lines[0]);
});

test.each([
  [{ ok: true, lines: ["PASS pair"] }, 0],
  [{ ok: false, lines: ["FAIL pair"] }, 1],
])("maps pair comparison result %j to its exit code", async (result, exitCode) => {
  const write = jest.fn();
  const compareCommand = jest.fn().mockResolvedValue(result);

  expect(
    await runCli(["compare", "../core2"], { version: "1", cwd: "repo", write, compareCommand }),
  ).toBe(exitCode);
  expect(compareCommand).toHaveBeenCalledWith("repo", "../core2");
  expect(write).toHaveBeenCalledWith(result.lines[0]);
});

test("lists catalog components", async () => {
  const write = jest.fn();
  const catalogCommand = jest.fn(() => ({
    components: [
      {
        id: "dns",
        name: "DNS",
        configPaths: ["etc/named.conf"],
        health: { unit: "named.service" },
        action: { operation: "reload", unit: "named.service" },
      },
    ],
  }));

  await expect(runCli(["catalog"], { cwd: "router", write, catalogCommand })).resolves.toBe(0);
  expect(catalogCommand).toHaveBeenCalledWith("router");
  expect(write).toHaveBeenCalledWith(
    "dns — DNS | paths: etc/named.conf | health: named.service | action: reload named.service",
  );
});

test("reports an absent catalog", async () => {
  const write = jest.fn();
  await expect(runCli(["catalog"], { write, catalogCommand: () => null })).resolves.toBe(1);
  expect(write).toHaveBeenCalledWith("No service catalog is configured.");
});

test("returns the usage code for an unknown component", async () => {
  await expect(
    runCli(["status", "--local", "dns"], {
      write: jest.fn(),
      catalogCommand: () => ({ components: [] }),
      statusCommand: jest.fn().mockResolvedValue({
        ok: false,
        usageError: true,
        lines: ["Unknown component: dns"],
      }),
    }),
  ).resolves.toBe(2);
});

test("returns success for a valid status command", async () => {
  await expect(
    runCli(["status", "--local", "dns"], {
      write: jest.fn(),
      catalogCommand: () => ({ components: [] }),
      statusCommand: jest
        .fn()
        .mockResolvedValue({ ok: true, usageError: false, lines: ["Healthy"] }),
    }),
  ).resolves.toBe(0);
});

test("reports invalid status syntax", async () => {
  const write = jest.fn();
  await expect(runCli(["status", "dns", "dhcp"], { write })).resolves.toBe(2);
  expect(write).toHaveBeenCalledWith("Invalid arguments for status.");
});

test("reports malformed catalogs as operational failures", async () => {
  const write = jest.fn();
  await expect(
    runCli(["reload"], {
      write,
      catalogCommand: () => {
        throw new Error("Invalid core-catalog.yaml");
      },
    }),
  ).resolves.toBe(1);
  expect(write).toHaveBeenCalledWith("Catalog error: Invalid core-catalog.yaml");
});

test("reports a malformed catalog in the catalog command", async () => {
  const write = jest.fn();
  await expect(
    runCli(["catalog"], {
      write,
      catalogCommand: () => {
        throw new Error("Invalid core-catalog.yaml");
      },
    }),
  ).resolves.toBe(1);
  expect(write).toHaveBeenCalledWith("Catalog error: Invalid core-catalog.yaml");
});
test("requires explicit local status and keeps JSON errors separate", async () => {
  const write = jest.fn();
  const systemCommand = jest.fn();
  const options = {
    cwd: "/no-such-router",
    write,
    systemCommand,
    catalogCommand: () => ({
      components: [{ id: "dns", name: "DNS", health: { unit: "dns.service" } }],
    }),
  };
  for (const [args, code] of [
    [["--json"], 1],
    [["--json", "--json"], 2],
    [["--repo", "--json"], 2],
    [["--local", "--json"], 0],
  ]) {
    write.mockClear();
    expect(await runCli(["status", ...args], options)).toBe(code);
    expect(write).toHaveBeenCalledTimes(1);
    expect(JSON.parse(write.mock.calls[0][0]).ok).toBe(code === 0);
  }
  expect(systemCommand).toHaveBeenCalledTimes(1);
  expect(systemCommand.mock.calls[0][0]).toBe("systemctl");
});
