import { expect, test } from "@jest/globals";
import parseHaproxyStats from "../../../../../src/backend/metrics/haproxy.mjs";

test("parses HAProxy stats", () => {
  expect(
    parseHaproxyStats(
      "# pxname,svname,status,scur,stot,bin,bout,econ,eresp\nweb,BACKEND,UP,0,1,2,3,0,0\n",
    ),
  ).toMatchObject({
    totals: { backends: 1 },
  });
});
