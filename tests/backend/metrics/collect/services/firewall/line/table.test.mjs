import { expect, test } from "@jest/globals";
import parseFirewallTableMarker from "../../../../../../../src/backend/metrics/collect/services/firewall/line/table.mjs";

test.each([
  ["*filter", "filter"],
  ["*", null],
  ["COMMIT", null],
])("parses firewall table marker %s", (line, table) =>
  expect(parseFirewallTableMarker(line)).toBe(table),
);
