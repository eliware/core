import { expect, test } from "@jest/globals";
import validateFileContent from "../../../src/preflight-config/file/content.mjs";

test("reports null bytes in any supported file", () => {
  expect(validateFileContent("etc/chrony.conf", "allow 10.0.0.0/24\0")).toEqual([
    "FAIL etc/chrony.conf: file contains a null byte.",
  ]);
});

test("reports malformed Kea JSON before service validation", () => {
  expect(validateFileContent("etc/kea/kea-dhcp4.conf", "{")).toEqual([
    "FAIL etc/kea/kea-dhcp4.conf: invalid JSON syntax (CloseBraceExpected).",
  ]);
});

test("runs WireGuard validation for its managed configuration", () => {
  expect(validateFileContent("etc/wireguard/wg0.conf", "[Interface]\nUnknown = value")).toContain(
    "FAIL etc/wireguard/wg0.conf: unknown interface setting Unknown.",
  );
});
