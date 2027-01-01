import { expect, jest, test } from "@jest/globals";
import reloadConfiguration from "../../../src/backend/deployment/reload-configuration.mjs";

const catalog = {
  components: [
    {
      configPaths: ["etc/named.conf"],
      action: { operation: "reload", unit: "named.service" },
    },
  ],
};

function setup(overrides = {}) {
  return {
    loadCatalog: () => catalog,
    previousCommit: "abc",
    repositoryPath: "/router",
    run: jest.fn().mockResolvedValue({ stdout: "M\0etc/named.conf\0" }),
    runStep: jest.fn(),
    steps: [],
    onStart: jest.fn(),
    onPlan: jest.fn(),
    onReloadStart: jest.fn(),
    ...overrides,
  };
}

test("uses npm reload when the repository has no catalog", async () => {
  const state = setup({ loadCatalog: undefined });

  await expect(reloadConfiguration(state)).resolves.toEqual({ actions: undefined, started: true });
  expect(state.runStep).toHaveBeenCalledWith("npm run reload", "npm", ["run", "reload"]);
  expect(state.onReloadStart).toHaveBeenCalledTimes(1);
});

test("runs targeted actions from the catalog", async () => {
  const state = setup();

  await expect(reloadConfiguration(state)).resolves.toEqual({
    actions: [{ operation: "reload-or-restart", unit: "named.service" }],
    started: true,
  });
  expect(state.run).toHaveBeenCalledWith(
    "systemctl",
    ["reload-or-restart", "named.service"],
    expect.objectContaining({ cwd: "/router" }),
  );
  expect(state.onPlan).toHaveBeenCalledWith([
    { operation: "reload-or-restart", unit: "named.service" },
  ]);
  expect(state.onReloadStart).toHaveBeenCalledTimes(1);
});

test("skips catalog components with unchanged paths", async () => {
  const selectedCatalog = {
    components: [
      ...catalog.components,
      {
        id: "proxy",
        name: "Proxy",
        configPaths: ["etc/haproxy/haproxy.cfg"],
        action: { operation: "restart", unit: "haproxy.service" },
      },
    ],
  };
  const state = setup({
    loadCatalog: () => selectedCatalog,
    run: jest.fn().mockResolvedValue({ stdout: "M\0etc/named.conf\0" }),
  });
  await reloadConfiguration(state);
  expect(state.run).toHaveBeenCalledTimes(2);
  expect(state.run).toHaveBeenLastCalledWith(
    "systemctl",
    ["reload-or-restart", "named.service"],
    expect.objectContaining({ cwd: "/router" }),
  );
  expect(state.steps).toEqual([{ name: "reload-or-restart named.service", status: "passed" }]);
});

test("captures planned actions before attempting a reload", async () => {
  const run = jest.fn(async (command, args) => {
    if (command === "git" && args[0] === "diff") return { stdout: "M\0etc/named.conf\0" };
    if (command === "systemctl") throw new Error("systemctl failed");
    return {};
  });
  const state = setup({ run });

  await expect(reloadConfiguration(state)).rejects.toMatchObject({
    stepName: "reload-or-restart named.service",
  });
  expect(state.onPlan).toHaveBeenCalledWith([
    { operation: "reload-or-restart", unit: "named.service" },
  ]);
  expect(state.onReloadStart).toHaveBeenCalledTimes(1);
});

test("records when no catalog component changed", async () => {
  const state = setup({ run: jest.fn().mockResolvedValue({ stdout: "M\0README.md\0" }) });

  await expect(reloadConfiguration(state)).resolves.toEqual({ actions: [], started: false });
  expect(state.steps).toEqual([{ name: "No catalog components changed", status: "passed" }]);
  expect(state.onPlan).toHaveBeenCalledWith([]);
  expect(state.onReloadStart).not.toHaveBeenCalled();
  expect(state.onStart).toHaveBeenCalledWith("No catalog components changed", state.steps);
});
