import { expect, test } from "@jest/globals";
import validateConfigFile from "../../src/preflight-config/file-validator.mjs";

test("reports null bytes for a single configuration file", () => {
  expect(validateConfigFile("etc/chrony.conf", "allow 10.0.0.0/24\0", [])).toContain(
    "FAIL etc/chrony.conf: file contains a null byte.",
  );
});

test("reports malformed Kea JSON before domain validation", () => {
  expect(validateConfigFile("etc/kea/kea-dhcp4.conf", "{", [], {})).toContain(
    "FAIL etc/kea/kea-dhcp4.conf: invalid JSON syntax (CloseBraceExpected).",
  );
});
