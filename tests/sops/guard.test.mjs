import { test, expect } from "@jest/globals";
import fixture from "../../test-fixtures/credentials.mjs";
import guard from "../../src/sops/guard.mjs";

test("checks encrypted documents and rejects identities and plaintext", () => {
  const { source, document } = fixture();
  expect(guard("notes.txt", "public")).toBeUndefined();
  expect(guard("secrets/router.sops.json", source)).toHaveLength(2);
  const peer = "config/peer-access.sops.json";
  expect(
    guard(peer, JSON.stringify({ peerToken: document.data, sops: document.sops })),
  ).toHaveLength(2);
  expect(() => guard(peer, source)).toThrow();
  for (const [file, value] of [
    ["secrets/a", ""],
    ["a.txt", "AGE-SECRET-" + "KEY-1SYNTHETIC"],
    ["etc/a", "PrivateKey = synthetic"],
    ["root/.ssh/a", ""],
    [".env", ""],
  ])
    expect(() => guard(file, value)).toThrow();
});
test("blocks CLI tokens and local verifier files", () => {
  expect(() => guard("notes", "cli.router-a." + "a".repeat(43))).toThrow();
  expect(() => guard("cli-access.json", "{}")).toThrow();
});
