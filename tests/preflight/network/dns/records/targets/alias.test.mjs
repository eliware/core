import { expect, test } from "@jest/globals";
import validateAliasTarget from "../../../../../../src/preflight/network/dns/records/targets/alias.mjs";

test.each(["PTR", "CNAME"])("validates %s target names", (type) => {
  expect(validateAliasTarget(type, ["host.test."])).toBeNull();
  expect(validateAliasTarget(type, ["bad/name"])).toContain(`${type} record`);
});
