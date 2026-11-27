import { expect, test } from "@jest/globals";
import readUniqueInstanceValue from "../../../../src/pair/keepalived/instance/field-value.mjs";

test("returns a value only when one matching field appears", () => {
  expect(readUniqueInstanceValue("state MASTER", /state\s+(\S+)/u, /state\s+\S+/gu)).toBe("MASTER");
  expect(
    readUniqueInstanceValue("state MASTER state BACKUP", /state\s+(\S+)/u, /state\s+\S+/gu),
  ).toBeUndefined();
  expect(readUniqueInstanceValue("priority 10", /state\s+(\S+)/u, /state\s+\S+/gu)).toBeUndefined();
});
