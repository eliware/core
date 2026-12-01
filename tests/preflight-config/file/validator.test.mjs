import { expect, test } from "@jest/globals";
import validateConfigFile from "../../../src/preflight-config/file/validator.mjs";

test("orchestrates the file-specific validation modules", () => {
  expect(validateConfigFile("etc/kea/kea-dhcp4.conf", "{", [])).toContain(
    "FAIL etc/kea/kea-dhcp4.conf: invalid JSON syntax (CloseBraceExpected).",
  );
});
