import { expect, test } from "@jest/globals";
import createPairRepo from "../../../../test-fixtures/core-pair.mjs";
import parseInstanceBlocks from "../../../../src/pair/keepalived/instance/parser.mjs";

test("scans named VRRP blocks and preserves source bodies", () => {
  const source = createPairRepo("core1")["etc/keepalived/keepalived.conf"];
  const blocks = parseInstanceBlocks(source);

  expect(blocks.get("VI_169").body).toContain("state MASTER");
  expect(blocks.get("VI_169").validationBody).toContain("state MASTER");
});

test("rejects empty, incomplete, and duplicate VRRP blocks", () => {
  expect(parseInstanceBlocks("")).toBeNull();
  expect(parseInstanceBlocks("vrrp_instance VI { state MASTER")).toBeNull();
  expect(parseInstanceBlocks("vrrp_instance VI { }\nvrrp_instance VI { }")).toBeNull();
});
