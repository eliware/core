import { expect, jest, test } from "@jest/globals";
import isRestartActive from "../../../../src/backend/deployment/admission/restart-active.mjs";

test("checks the worker for a running deployment", () => {
  const run = jest.fn().mockReturnValue({ status: 0 });
  expect(isRestartActive({ status: "running", runId: "123" }, run)).toBe(true);
  expect(run).toHaveBeenCalledWith(
    "systemctl",
    ["is-active", "--quiet", "eliware-core-restart-123.service"],
    { timeout: 5000 },
  );
});

test("allows an inactive worker and rejects an unavailable systemd check", () => {
  const status = { status: "running", runId: "123" };
  expect(isRestartActive(status, () => ({ status: 3 }))).toBe(false);
  expect(() => isRestartActive(status, () => ({ status: null, error: new Error() }))).toThrow();
});

test("ignores completed deployments and invalid worker identifiers", () => {
  const run = jest.fn();
  expect(isRestartActive({ status: "succeeded", runId: "123" }, run)).toBe(false);
  expect(isRestartActive({ status: "running", runId: "../other" }, run)).toBe(false);
  expect(run).not.toHaveBeenCalled();
  expect(isRestartActive(undefined)).toBe(false);
});

test("handles missing units and unexpected systemd failures", () => {
  const status = { status: "running", runId: "123" };
  expect(isRestartActive(status, () => ({ status: 4 }))).toBe(false);
  expect(() => isRestartActive(status, () => ({ status: 1 }))).toThrow();
  expect(() => isRestartActive(status, () => ({ status: null }))).toThrow();
});
