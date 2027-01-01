import { expect, jest, test } from "@jest/globals";
const existsSync = jest.fn();
const readFileSync = jest.fn();
jest.unstable_mockModule("node:fs", () => ({ existsSync, readFileSync }));
const { default: reload } = await import("../../../../src/backend/deployment/catalog/reload.mjs");
const { default: recover } = await import("../../../../src/backend/deployment/recovery-unit.mjs");

const root = "etc/systemd/system/";
const timer = root + "route.timer";
const service = root + "route.service";
const loaded = "LoadState=loaded\nNeedDaemonReload=no\nActiveState=active\n";
const calendar =
  "TimersCalendar={ OnCalendar=*-*-* *:01/10:00 ; next_elapse=Fri 2027-01-01 10:01:00 UTC }\nNextElapseUSecRealtime=Fri 2027-01-01 10:01:00 UTC";
const repositoryPath = "/router";

function setup(diff, output, files = [timer]) {
  readFileSync.mockClear().mockReturnValue("");
  existsSync.mockImplementation((path) => files.includes(path.slice(repositoryPath.length + 1)));
  const run = jest.fn(async (command, args) => {
    if (args[0] === "diff") return { stdout: diff };
    if (args[0] === "show") return { stdout: output };
    return {};
  });
  const action = { operation: "reload", unit: "frr.service" };
  const catalog = { components: [{ configPaths: [root + "**", "etc/frr/**"], action }] };
  return {
    catalog,
    repositoryPath,
    previousCommit: "abc",
    run,
    steps: [],
    onPlan: jest.fn(),
    onReloadStart: jest.fn(),
    onStart: jest.fn(),
  };
}

test("loads a timer without reloading FRR", async () => {
  const options = setup("M\0" + timer + "\0", loaded + "FragmentPath=/" + timer + "\n" + calendar);
  readFileSync.mockReturnValue("[Timer]\nOnCalendar=*-*-* *:01/10:00");
  await reload(options);
  expect(options.run.mock.calls.map(([, args]) => args[0])).toEqual([
    "diff",
    "daemon-reload",
    "show",
  ]);
  expect(options.steps[1].detail).toContain("10:01:00");
});

test("loads a service and its drop-in once before routing changes", async () => {
  const drop = service + ".d/override.conf";
  const options = setup(
    `A\0${service}\0M\0${drop}\0M\0etc/frr/frr.conf\0`,
    loaded + `FragmentPath=/${service}\nDropInPaths=/${drop}`,
    [service, drop],
  );
  await reload(options);
  expect(options.steps.map((s) => s.name)).toEqual([
    "daemon-reload",
    "verify route.service",
    "reload-or-restart frr.service",
  ]);
  expect(options.steps[1].detail).toContain("restart");
});

test("preserves a separate restart for the matching service only", async () => {
  const options = setup(`M\0${service}\0`, loaded + "FragmentPath=/" + service, [service]);
  options.catalog.components.push(
    { configPaths: [service], action: { operation: "restart", unit: "route.service" } },
    { configPaths: [timer], action: { operation: "restart", unit: "other.service" } },
  );
  await reload(options);
  expect(options.steps.map((s) => s.name)).toEqual([
    "daemon-reload",
    "verify route.service",
    "restart route.service",
  ]);
});

test("checks both sides of a rename and loads a monotonic timer", async () => {
  const options = setup(
    `R100\0${root}old.timer\0${timer}\0`,
    loaded +
      "FragmentPath=/" +
      timer +
      "\nTimersMonotonic={ OnBootUSec=1min }\nNextElapseUSecMonotonic=1h",
  );
  options.run
    .mockResolvedValueOnce({ stdout: `R100\0${root}old.timer\0${timer}\0` })
    .mockResolvedValueOnce({})
    .mockRejectedValueOnce({ code: 4, stdout: "LoadState=not-found" });
  await reload(options);
  expect(options.steps.map((s) => s.name)).toEqual([
    "daemon-reload",
    "verify old.timer",
    "verify route.timer",
  ]);
});

test.each([
  "LoadState=error",
  loaded.replace("=no", "=yes"),
  loaded,
  loaded +
    "FragmentPath=/" +
    timer +
    "\nTimersCalendar=OnCalendar=daily\nNextElapseUSecRealtime=n/a",
])("rejects invalid timer state %s", async (output) => {
  const options = setup(`M\0${timer}\0`, output);
  await expect(reload(options)).rejects.toMatchObject({ stepName: "verify route.timer" });
});

test("propagates an inspection failure", async () => {
  const options = setup("", "", []);
  options.run
    .mockResolvedValueOnce({ stdout: `D\0${timer}\0` })
    .mockResolvedValueOnce({})
    .mockRejectedValueOnce(new Error("denied"));
  await expect(reload(options)).rejects.toThrow("verify route.timer");
});

test("reloads restored units after a failed daemon reload", async () => {
  const options = setup("", "LoadState=not-found", []);
  options.run
    .mockResolvedValueOnce({ stdout: `D\0${timer}.d/calendar.conf\0` })
    .mockRejectedValueOnce(new Error("denied"));
  await expect(reload(options)).rejects.toMatchObject({ stepName: "daemon-reload" });
  await recover({
    ...options,
    reloadStarted: true,
    catalogActions: options.onPlan.mock.calls[0][0],
  });
  expect(options.run.mock.calls.map(([, args]) => args[0])).toEqual([
    "diff",
    "daemon-reload",
    "reset",
    "daemon-reload",
    "show",
  ]);
});

test.each([true, false])(
  "compares normalized calendar schedules with systemd (%s)",
  async (matches) => {
    const options = setup(
      `M\0${timer}\0`,
      loaded + "FragmentPath=/router/" + timer + "\n" + calendar,
    );
    readFileSync.mockReturnValue("OnCalendar=\nOnCalendar=*-*-* *:1/10:00");
    const original = options.run.getMockImplementation();
    options.run.mockImplementation(async (command, args) =>
      command === "systemd-analyze"
        ? { stdout: matches ? "Normalized form: *-*-* *:01/10:00" : "Original form: daily" }
        : original(command, args),
    );
    if (matches) await expect(reload(options)).resolves.toMatchObject({ started: true });
    else await expect(reload(options)).rejects.toThrow("verify route.timer");
  },
);

test("skips a deleted drop-in when checking an active timer", async () => {
  const options = setup(
    `D\0${timer}.d/override.conf\0`,
    loaded + "FragmentPath=/" + timer + "\n" + calendar,
    [],
  );
  await reload(options);
  expect(readFileSync).not.toHaveBeenCalled();
});
