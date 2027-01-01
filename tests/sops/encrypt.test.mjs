import { expect, test, jest } from "@jest/globals";
import encrypt from "../../src/sops/encrypt.mjs";
import fixture from "../../test-fixtures/credentials.mjs";
test("pipes local files into SOPS and saves only ciphertext", () => {
  const f = fixture();
  const run = jest.fn(() => f.source);
  const apply = () => encrypt({ ...f, run, generation: 2 });
  expect(apply).toThrow("Missing source");
  f.records.set("/eliware/a/.env", "synthetic");
  f.records.set("/root/.ssh/id_rsa", "synthetic");
  f.records.set("/etc/kea/kea-api-password", "synthetic");
  apply();
  expect(f.records.get("/etc/eliware/core/router.sops.json")).toBe(f.source);
  expect(run.mock.calls[0][2].input).toContain("synthetic");
  expect(run.mock.calls[0][1].join()).not.toContain("synthetic");
  const save = () =>
    f.records.set("/etc/eliware/core/secret-policy.json", JSON.stringify(f.policy));
  f.policy.operator = "unknown";
  save();
  expect(apply).toThrow("recipients");
  f.policy.files.push("unknown");
  save();
  expect(apply).toThrow("destination");
  f.policy.host = "foreign";
  save();
  expect(apply).toThrow("policy");
});
