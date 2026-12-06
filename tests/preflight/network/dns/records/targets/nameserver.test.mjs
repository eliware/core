import { expect, test } from "@jest/globals";
import validateNameserverTarget from "../../../../../../src/preflight/network/dns/records/targets/nameserver.mjs";

test("validates NS target names", () => {
  expect(validateNameserverTarget("NS", ["ns.test."])).toBeNull();
  expect(validateNameserverTarget("NS", ["bad/name"])).toContain("NS record");
});
