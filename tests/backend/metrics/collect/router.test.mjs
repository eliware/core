import { expect, jest, test } from "@jest/globals";
const execFile = jest.fn((command, args, options, callback) =>
  callback(null, { stdout: '[{"ifname":"eth0","operstate":"UP","addr_info":[]}]' }),
);
jest.unstable_mockModule("node:child_process", () => ({ execFile }));
const { default: collectRouterMetric } =
  await import("../../../../src/backend/metrics/collect/router.mjs");

const metricRun = jest.fn(async (command, args) => {
  if (command.endsWith("keepalived") || command === "/proc/1234/exe") return { stdout: "36\n" };
  if (command === "ip" && args.includes("address"))
    return { stdout: '[{"ifname":"eth0","operstate":"UP","addr_info":[]}]' };
  if (command === "ip" && args.includes("route"))
    return { stdout: '[{"dst":"default","gateway":"10.0.0.1"}]' };
  if (command === "ip") return { stdout: '[{"dst":"10.0.0.1","state":["REACHABLE"]}]' };
  return {
    stdout: args[1].includes("summary")
      ? '{"ipv4Unicast":{"peers":{"10.0.0.2":{"state":"Established"}}}}'
      : '{"10.0.0.0/24":[{"protocol":"bgp"}]}',
  };
});

test("dispatches supported router metrics to their collectors", async () => {
  await expect(
    collectRouterMetric({ type: "interfaces" }, { run: metricRun }),
  ).resolves.toMatchObject({
    totals: { interfaces: 1 },
  });
  await expect(collectRouterMetric({ type: "routes" }, { run: metricRun })).resolves.toMatchObject({
    totals: { routes: 1 },
  });
  await expect(collectRouterMetric({ type: "arp" }, { run: metricRun })).resolves.toMatchObject({
    totals: { neighbors: 1 },
  });
  await expect(collectRouterMetric({ type: "frr" }, { run: metricRun })).resolves.toMatchObject({
    totals: { peers: 1 },
  });
  await expect(
    collectRouterMetric(
      { type: "vrrp", pidPath: "/pid", path: "/vrrp.json" },
      {
        run: metricRun,
        readFile: async (path) =>
          path === "/pid" ? "1234" : path === "/proc/1234/comm" ? "keepalived" : '{"v1":[]}',
        readlink: async () => "/usr/sbin/keepalived",
        signalProcess: jest.fn(),
        vrrpDelayMs: 0,
      },
    ),
  ).resolves.toMatchObject({ totals: { instances: 0 } });
});

test("rejects unknown router metrics", async () => {
  await expect(collectRouterMetric({ type: "unknown" })).rejects.toThrow("Unsupported metric type");
});

test("uses the default command runner", async () => {
  await expect(collectRouterMetric({ type: "interfaces" })).resolves.toMatchObject({
    totals: { interfaces: 1, up: 1 },
  });
  expect(execFile).toHaveBeenCalledWith(
    "ip",
    ["-j", "-s", "address", "show"],
    { timeout: 10_000 },
    expect.any(Function),
  );
});
