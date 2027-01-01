import { expect, test } from "@jest/globals";
import { standalone, paired, catalog, file } from "../../test-fixtures/manifest.mjs";
import parse from "../../src/manifest/parse.mjs";
test("migrates version zero and sorts roles without changing the source", () => {
  const { host, ...rest } = paired;
  expect(parse(JSON.stringify({ ...rest, hostname: host, version: 0 }), catalog)).toEqual(paired);
  expect(Object.keys(parse(JSON.stringify(standalone), catalog).interfaces)).toEqual([
    "lan",
    "wan",
  ]);
});
test.each([
  { version: 5 },
  { version: 0 },
  { peer: "lab-a" },
  { password: "bad" },
  { interfaces: { lan: "eth0", wan: "eth0" } },
  { interfaces: null },
  { interfaces: [] },
  { interfaces: {} },
  { interfaces: { "!": "eth0" } },
  { services: ["unknown.service"] },
  { secrets: [42] },
  { dependencies: ["-bad"] },
  { files: ["etc/../root"] },
  { files: ["/etc/passwd"] },
  { files: ["etc/kea/kea-dhcp4.conf"] },
  { obsolete: [file] },
  { platform: "other" },
  { host: 123 },
])("rejects a conflict or unsupported field %j", (override) => {
  expect(() => parse(JSON.stringify({ ...standalone, ...override }), catalog)).toThrow();
});
