import { expect, test } from "@jest/globals";
import summarizeDhcpLeases from "../../../src/backend/metrics/dhcp-leases.mjs";

test("delegates lease summaries through the public entry point", () => {
  const now = Date.parse("2026-11-19T12:00:00Z");
  const source = "lease 10.0.0.2 { ends 4 2026/11/19 13:00:00; binding state active; }";

  expect(summarizeDhcpLeases(source, "isc", now)).toEqual({ totals: { activeLeases: 1 } });
  expect(summarizeDhcpLeases("", "isc")).toEqual({ totals: { activeLeases: 0 } });
});
