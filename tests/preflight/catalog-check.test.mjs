import { expect, test } from "@jest/globals";
import checkRepositoryCatalog from "../../src/preflight/catalog-check.mjs";

test("checks parsed repository catalog values against repository files", () => {
  expect(
    checkRepositoryCatalog(
      "core-catalog.yaml",
      [
        "version: 1",
        "components:",
        "  - id: dns",
        "    name: DNS",
        "    configPaths: [etc/**]",
        "    health: {type: systemd, unit: named.service}",
        "    action: {type: systemd, operation: reload, unit: named.service}",
      ].join("\n"),
      ["etc/named.conf"],
    ),
  ).toEqual({
    errors: [],
    lines: ["PASS service catalog, entries: 1"],
    parsed: true,
  });
});

test("reports catalog parse errors without running catalog validation", () => {
  expect(checkRepositoryCatalog("core-catalog.yaml", "version: [", [])).toEqual({
    error: "invalid YAML syntax",
    errors: [],
    lines: [],
    parsed: false,
  });
});
