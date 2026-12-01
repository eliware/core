import { expect, test } from "@jest/globals";
import summarizeHaproxyRows from "../../../../src/backend/metrics/haproxy/summary.mjs";

test("aggregates backend and server counters", () => {
  expect(
    summarizeHaproxyRows([
      { pxname: "web", svname: "node", status: "UP", scur: "2" },
      { pxname: "web", svname: "BACKEND", status: "UP", scur: "2", bin: "100" },
    ]),
  ).toMatchObject({
    totals: { servers: 1, up: 1, sessions: 2, bytesIn: 100 },
    backends: [{ name: "web" }],
  });
});
