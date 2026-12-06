import { expect, test } from "@jest/globals";
import normalizeSourceAddress from "../../../../src/pair/normalizers/keepalived/source-address.mjs";

test("normalizes unicast source addresses", () => {
  expect(normalizeSourceAddress("  unicast_src_ip 192.0.2.1\n")).toBe(
    "    unicast_src_ip <local-address>\n",
  );
});
