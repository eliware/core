import { expect, test } from "@jest/globals";
import validateMailExchangeTarget from "../../../../../../src/preflight/network/dns/records/targets/mail-exchange.mjs";

test("validates MX preference and target fields", () => {
  expect(validateMailExchangeTarget("MX", ["10", "mail.test."])).toBeNull();
  expect(validateMailExchangeTarget("MX", ["bad", "mail.test."])).toContain("MX record");
  expect(validateMailExchangeTarget("MX", ["65536", "mail.test."])).toContain("MX record");
  expect(validateMailExchangeTarget("MX", ["10", "bad/name"])).toContain("MX record");
  expect(validateMailExchangeTarget("MX", ["10"])).toContain("MX record");
  expect(validateMailExchangeTarget("MX", [])).toContain("MX record");
});
