import { expect, test } from "@jest/globals";
import extractVirtualAddressBlock from "../../../../src/pair/keepalived/address/block.mjs";

test("extracts the virtual address block from an instance body", () => {
  expect(
    extractVirtualAddressBlock(
      "state MASTER\nvirtual_router_id 1\nvirtual_ipaddress {\n 192.0.2.9/24\n}\npriority 101",
    ),
  ).toBe("\n 192.0.2.9/24\n");
});

test("returns null when the virtual address block is missing", () => {
  expect(extractVirtualAddressBlock("state MASTER")).toBeNull();
});
