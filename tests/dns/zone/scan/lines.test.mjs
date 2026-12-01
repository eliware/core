import { expect, test } from "@jest/globals";
import scanDnsZoneLines from "../../../../src/dns/zone/scan/lines.mjs";

test("cleans DNS lines and reports their source positions and parenthesis changes", () => {
  expect(scanDnsZoneLines('\uFEFF@ IN TXT "text (value)" ; comment\r\n  1 2 (\r\n')).toEqual([
    {
      sourceLine: '@ IN TXT "text (value)" ; comment',
      line: '@ IN TXT "text (value)"',
      lineNumber: 1,
      parenthesisDelta: 0,
    },
    { sourceLine: "  1 2 (", line: "1 2 (", lineNumber: 2, parenthesisDelta: 1 },
    { sourceLine: "", line: "", lineNumber: 3, parenthesisDelta: 0 },
  ]);
});
