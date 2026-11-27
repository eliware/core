import { expect, test } from "@jest/globals";
import validateDdnsService from "../../../src/preflight/kea/ddns.mjs";

test("accepts a valid DDNS port", () => {
  expect(validateDdnsService({ port: 53001 })).toEqual([]);
});

test.each([0, 65536, 1.5])("rejects invalid DDNS port %s", (port) => {
  expect(validateDdnsService({ port })).toEqual(["port must be between 1 and 65535"]);
});
