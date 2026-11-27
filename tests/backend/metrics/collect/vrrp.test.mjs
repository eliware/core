import { expect, test } from "@jest/globals";
import collectVrrp from "../../../../src/backend/metrics/collect/vrrp.mjs";

test("summarizes state and virtual addresses from the collected snapshot", async () => {
  await expect(
    collectVrrp(
      { path: "/state" },
      {
        readFile: async () =>
          '{"v1":[{"data":{"iname":"VI_TEST","state":2,"vips":["192.0.2.1/24 dev enX0"]}}]}',
      },
    ),
  ).resolves.toMatchObject({
    totals: { instances: 1, master: 1 },
    instances: [{ name: "VI_TEST", state: "MASTER", virtualAddresses: ["192.0.2.1/24"] }],
  });
});
