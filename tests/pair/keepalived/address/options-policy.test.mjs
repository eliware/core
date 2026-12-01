import { expect, test } from "@jest/globals";
import hasInvalidAddressOptions from "../../../../src/pair/keepalived/address/options-policy.mjs";

test.each([
  [["192.0.2.1/24", "dev", "enX0", "notrack"], false],
  [["192.0.2.1/24", "label"], true],
  [["192.0.2.1/24", "unknown"], true],
  [["192.0.2.1/24", "notrack"], false],
])("validates address option policy for %j", (tokens, invalid) => {
  expect(hasInvalidAddressOptions(tokens)).toBe(invalid);
});
