import { expect, jest, test } from "@jest/globals";
import collectServiceMetric from "../../../../src/backend/metrics/collect/services.mjs";

test("rejects unsupported service metric types", async () => {
  await expect(collectServiceMetric({ type: "unknown" })).rejects.toThrow(
    "Unsupported service metric type",
  );
});

test("collects firewall metrics through the service dispatcher", async () => {
  const snapshot = "*filter\n:INPUT DROP [4:500]\n[2:200] -A INPUT -j ACCEPT\nCOMMIT\n";
  const run = jest.fn().mockResolvedValue({ stdout: snapshot });
  await expect(collectServiceMetric({ type: "firewall" }, { run })).resolves.toMatchObject({
    totals: { chains: 1, rules: 1 },
    rules: [{ chain: "INPUT", packets: 2, bytes: 200, target: "ACCEPT" }],
  });
  expect(run).toHaveBeenCalledWith("iptables-save", ["-c"], { timeout: 10_000 });
});
