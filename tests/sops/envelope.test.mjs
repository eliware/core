import { test, expect } from "@jest/globals";
import fixture from "../../test-fixtures/credentials.mjs";
import envelope from "../../src/sops/envelope.mjs";

test("accepts only encrypted data with separate recipients", () => {
  const { document, source } = fixture();
  expect(envelope(source)).toHaveLength(2);
  const reject = () => expect(() => envelope(JSON.stringify(document))).toThrow();
  document.sops.unencrypted_suffix = "invalid";
  reject();
  delete document.sops.unencrypted_suffix;
  document.sops.age[1] = document.sops.age[0];
  reject();
  document.sops.age[0].enc = "bad";
  reject();
  document.data = "plaintext";
  reject();
});
