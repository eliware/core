import { expect, jest, test } from "@jest/globals";
import parseFirewallRules from "../../../../../src/backend/metrics/collect/services/firewall/parser.mjs";
import collectServiceMetric from "../../../../../src/backend/metrics/collect/services.mjs";

test("parses firewall tables, counters, and readable rule fields", () => {
  const result = parseFirewallRules(
    "*filter\n:INPUT DROP [4:500]\n[2:200] -A INPUT -i enX0 -p tcp -s 10.0.0.1 -d 10.0.0.2 -j ACCEPT\n[0:0] -A OUTPUT\nCOMMIT\n",
  );
  expect(result).toEqual({
    totals: { chains: 1, rules: 2 },
    chains: [{ table: "filter", chain: "INPUT", policy: "DROP", packets: 4, bytes: 500 }],
    rules: [
      {
        table: "filter",
        chain: "INPUT",
        packets: 2,
        bytes: 200,
        target: "ACCEPT",
        protocol: "tcp",
        source: "10.0.0.1",
        destination: "10.0.0.2",
        input: "enX0",
        output: undefined,
      },
      {
        table: "filter",
        chain: "OUTPUT",
        packets: 0,
        bytes: 0,
        target: undefined,
        protocol: undefined,
        source: undefined,
        destination: undefined,
        input: undefined,
        output: undefined,
      },
    ],
  });
});

test("collects firewall rules through the command adapter", async () => {
  const run = jest.fn().mockResolvedValue({ stdout: "*filter\n:INPUT ACCEPT [1:2]\nCOMMIT\n" });
  await expect(collectServiceMetric({ type: "firewall" }, { run })).resolves.toMatchObject({
    totals: { chains: 1 },
  });
  expect(run).toHaveBeenCalledWith("iptables-save", ["-c"], { timeout: 10_000 });
});

test("ignores unrelated lines and handles an empty firewall snapshot", () => {
  expect(parseFirewallRules("# comment\nCOMMIT\n")).toEqual({
    totals: { chains: 0, rules: 0 },
    chains: [],
    rules: [],
  });
});
