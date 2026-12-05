import { expect, test } from "@jest/globals";
import recordPwaAuditCheck from "../../../src/backend/pwa-audit/checks.mjs";

test("records passed and failed checks with default details", () => {
  const checks = [];
  recordPwaAuditCheck(checks, "Manifest loads", true);
  recordPwaAuditCheck(checks, "Offline worker controls the app", false);
  expect(checks).toEqual([
    { name: "Manifest loads", passed: true, detail: "" },
    { name: "Offline worker controls the app", passed: false, detail: "" },
  ]);
});

test("records an optional failure detail", () => {
  const checks = [];
  recordPwaAuditCheck(checks, "PWA audit run", false, "browser unavailable");
  expect(checks).toEqual([{ name: "PWA audit run", passed: false, detail: "browser unavailable" }]);
});
