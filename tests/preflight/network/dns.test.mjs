import { expect, test } from "@jest/globals";
import validateDns from "../../../src/preflight/network/dns.mjs";

test("validates a complete DNS zone", () => {
  const zone =
    "@ IN SOA ns.test. host.test. (1 3600 600 86400 300)\n@ IN NS ns.test.\n@ IN A 192.0.2.1\n";

  expect(validateDns("test.zone", zone)).toEqual([]);
});

test("requires a start of authority record and a name server", () => {
  const errors = validateDns("test.zone", "@ IN A 192.0.2.1\n").join(" ");

  expect(errors).toContain("SOA");
  expect(errors).toContain("NS");
});
