import { expect, test } from "@jest/globals";
import destination from "../../src/sops/destination.mjs";
test("limits SSH files to approved names", () => {
  expect(destination("known-hosts-old")).toBe("/root/.ssh/known_hosts.old");
  expect(destination("../../etc/passwd")).toBeUndefined();
});
