import { expect, test } from "@jest/globals";
import validateServiceTarget from "../../../../../../src/preflight/network/dns/records/targets/service.mjs";

test("validates SRV numeric fields and target names", () => {
  expect(validateServiceTarget("SRV", ["1", "2", "443", "server.test."])).toBeNull();
  expect(validateServiceTarget("SRV", ["1", "2", "bad", "server.test."])).toContain("SRV record");
  expect(validateServiceTarget("SRV", ["1", "2", "443", "bad/name"])).toContain("SRV record");
  expect(validateServiceTarget("SRV", ["65536", "2", "443", "server.test."])).toContain(
    "SRV record",
  );
  expect(validateServiceTarget("SRV", ["1", "2", "443"])).toContain("SRV record");
  expect(validateServiceTarget("SRV", ["1", undefined, "443", "server.test."])).toContain(
    "SRV record",
  );
});
