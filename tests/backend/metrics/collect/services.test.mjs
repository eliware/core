import { expect, jest, test } from "@jest/globals";
const defaultRun = jest.fn();
jest.unstable_mockModule(
  "../../../../src/backend/metrics/collect/services/adapters/command.mjs",
  () => ({ default: defaultRun }),
);
const { default: collectServiceMetric } =
  await import("../../../../src/backend/metrics/collect/services.mjs");

test("collects firewall metrics through the service dispatcher", async () => {
  const snapshot = "*filter\n:INPUT DROP [4:500]\n[2:200] -A INPUT -j ACCEPT\nCOMMIT\n";
  const run = jest.fn().mockResolvedValue({ stdout: snapshot });
  await expect(collectServiceMetric({ type: "firewall" }, { run })).resolves.toMatchObject({
    totals: { chains: 1, rules: 1 },
    rules: [{ chain: "INPUT", packets: 2, bytes: 200, target: "ACCEPT" }],
  });
  expect(run).toHaveBeenCalledWith("iptables-save", ["-c"], { timeout: 10_000 });
});

test("uses default dependencies when collecting firewall metrics", async () => {
  defaultRun.mockResolvedValueOnce({ stdout: "*filter\n:INPUT DROP [0:0]\nCOMMIT\n" });
  await expect(collectServiceMetric({ type: "firewall" })).resolves.toMatchObject({
    totals: { chains: 1, rules: 0 },
  });
  expect(defaultRun).toHaveBeenCalledWith("iptables-save", ["-c"], { timeout: 10_000 });
});
