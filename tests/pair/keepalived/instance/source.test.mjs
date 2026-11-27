import { expect, test } from "@jest/globals";
import readInstanceSource from "../../../../src/pair/keepalived/instance/source.mjs";

test("reads a unique unicast source address", () => {
  expect(readInstanceSource("unicast_src_ip 10.0.0.1")).toBe("10.0.0.1");
  expect(readInstanceSource("unicast_src_ip 10.0.0.1 unicast_src_ip 10.0.0.2")).toBeUndefined();
});
