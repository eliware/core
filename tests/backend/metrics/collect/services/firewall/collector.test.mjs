import { expect, jest, test } from "@jest/globals";
import collectFirewall from "../../../../../../src/backend/metrics/collect/services/firewall/collector.mjs";

test("collects a complete firewall snapshot through the command adapter", async () => {
  const snapshot =
    "*filter\n:INPUT DROP [4:500]\n:OUTPUT ACCEPT [0:0]\n[2:200] -A INPUT -i enX0 -p tcp -s 10.0.0.1 -d 10.0.0.2 -j ACCEPT\n[0:0] -A OUTPUT\nCOMMIT\n";
  const run = jest.fn().mockResolvedValue({ stdout: snapshot });
  await expect(collectFirewall({ run, timeoutMs: 10_000 })).resolves.toMatchObject({
    totals: { chains: 2, rules: 2 },
    chains: [
      { table: "filter", chain: "INPUT", policy: "DROP", packets: 4, bytes: 500 },
      { table: "filter", chain: "OUTPUT", policy: "ACCEPT", packets: 0, bytes: 0 },
    ],
    rules: [
      {
        chain: "INPUT",
        packets: 2,
        bytes: 200,
        input: "enX0",
        protocol: "tcp",
        source: "10.0.0.1",
        destination: "10.0.0.2",
        target: "ACCEPT",
      },
      {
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
  expect(run).toHaveBeenCalledWith("iptables-save", ["-c"], { timeout: 10_000 });
});
