import { expect, test } from "@jest/globals";
import parseWireGuardLine from "../../../../../../src/backend/metrics/collect/services/wireguard/line-parser.mjs";

test("rejects empty and malformed dump lines", () => {
  expect(parseWireGuardLine("")).toBeNull();
  const key = `${"A".repeat(43)}=`;
  expect(
    parseWireGuardLine(`wg0\t${key}\t(none)\tbad endpoint\t10.0.0.2/32\t0\t100\t200\t25`),
  ).toBeNull();
});

test.each(["wg0\ttoo\tfew", "wg0\ttoo\tmany\tfields\there\tfor\tclassification"])(
  "ignores unsupported dump line shapes: %s",
  (line) => expect(parseWireGuardLine(line)).toBeNull(),
);
