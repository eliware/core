import { expect, test } from "@jest/globals";
import validateTargetRecord from "../../../../../src/preflight/network/dns/records/targets.mjs";

test.each([
  ["SOA", ["ns.test.", "host.test.", "1", "2", "3", "4", "5"]],
  ["NS", ["ns.test."]],
  ["PTR", ["host.test."]],
  ["CNAME", ["host.test."]],
  ["MX", ["10", "mail.test."]],
  ["SRV", ["1", "2", "443", "server.test."]],
  ["TXT", ["quoted"], null],
])("dispatches %s record target fields", (type, fields, expected = null) => {
  expect(validateTargetRecord(type, fields)).toBe(expected);
});
