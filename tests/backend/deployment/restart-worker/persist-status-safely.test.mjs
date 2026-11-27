import { expect, jest, test } from "@jest/globals";
import persistStatusSafely from "../../../../src/backend/deployment/restart-worker/persist-status-safely.mjs";

test("logs status persistence failures without throwing", async () => {
  const error = new Error("status store unavailable");
  const saveStatus = jest.fn().mockRejectedValue(error);
  const logError = jest.spyOn(console, "error").mockImplementation(() => {});
  try {
    await expect(persistStatusSafely(saveStatus, { status: "succeeded" })).resolves.toBeUndefined();
    expect(logError).toHaveBeenCalledWith(
      "Core could not save the final deployment status.",
      error,
    );
  } finally {
    logError.mockRestore();
  }
});

test("persists status without logging when storage succeeds", async () => {
  const saveStatus = jest.fn().mockResolvedValue(undefined);
  const logError = jest.spyOn(console, "error").mockImplementation(() => {});
  try {
    await persistStatusSafely(saveStatus, { status: "succeeded" });
    expect(saveStatus).toHaveBeenCalledWith({ status: "succeeded" });
    expect(logError).not.toHaveBeenCalled();
  } finally {
    logError.mockRestore();
  }
});
