import { expect, jest, test } from "@jest/globals";
import dispatchRouterMetric from "../../../../../src/backend/metrics/collect/router/dispatcher.mjs";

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
    dispatchRouterMetric({ type: "interfaces" }, { run: metricRun }),
  ).resolves.toMatchObject({ totals: { interfaces: 1 } });
  await expect(dispatchRouterMetric({ type: "routes" }, { run: metricRun })).resolves.toMatchObject(
    {
      totals: { routes: 1 },
    },
  );
  await expect(dispatchRouterMetric({ type: "arp" }, { run: metricRun })).resolves.toMatchObject({
    totals: { neighbors: 1 },
  });
  await expect(dispatchRouterMetric({ type: "frr" }, { run: metricRun })).resolves.toMatchObject({
    totals: { peers: 1 },
  });
});

test("dispatches VRRP metrics with their dependencies", async () => {
  await expect(
    dispatchRouterMetric(
      { type: "vrrp", pidPath: "/pid", path: "/vrrp.json" },
      {
        run: metricRun,
        verifyProcess: async () => 1234,
        readFile: async (path) =>
          path === "/pid" ? "1234" : path === "/proc/1234/comm" ? "keepalived" : '{"v1":[]}',
        readlink: async () => "/usr/sbin/keepalived",
        signalProcess: jest.fn(),
        vrrpDelayMs: 0,
      },
    ),
  ).resolves.toMatchObject({ totals: { instances: 0 } });
});

test("rejects unsupported metric types", async () => {
  await expect(dispatchRouterMetric({ type: "unsupported" }, { run: metricRun })).rejects.toThrow(
    "Unsupported metric type",
  );
});
