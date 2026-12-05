import { expect, test } from "@jest/globals";
import { createLogger, registerHandlers, registerSignals } from "@eliware/common";
import createRuntimeAdapters from "../../../src/backend/runtime/adapters.mjs";

test("provides package logger and process-handler adapters", () => {
  expect(createRuntimeAdapters()).toEqual({ createLogger, registerHandlers, registerSignals });
});
