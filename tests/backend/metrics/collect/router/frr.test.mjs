import { expect, jest, test } from "@jest/globals";
import collectFrr from "../../../../../src/backend/metrics/collect/router/frr.mjs";

test("collects BGP peers and routes from FRR", async () => {
  const run = jest
    .fn()
    .mockResolvedValueOnce({
      stdout: '{"ipv4Unicast":{"peers":{"10.0.0.2":{"state":"Established"}}}}',
    })
    .mockResolvedValueOnce({ stdout: '{"10.0.0.0/24":[{"protocol":"bgp"}]}' });
  await expect(collectFrr({ run, timeoutMs: 1000 })).resolves.toMatchObject({
    totals: { peers: 1, established: 1, routes: 1 },
  });
  expect(run.mock.calls.map(([command, args]) => [command, args])).toEqual([
    ["vtysh", ["-c", "show bgp summary json"]],
    ["vtysh", ["-c", "show ip route json"]],
  ]);
});
