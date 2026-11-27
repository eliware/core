import { expect, jest, test } from "@jest/globals";
import createServiceMetricDependencies from "../../../../../src/backend/metrics/collect/services/dependencies.mjs";

test("provides default command, file, socket, time, and timeout dependencies", () => {
  const options = createServiceMetricDependencies();
  expect(options.run).toEqual(expect.any(Function));
  expect(options.readFile).toEqual(expect.any(Function));
  expect(options.socket).toEqual(expect.any(Function));
  expect(options.now()).toEqual(expect.any(Date));
  expect(options.timeoutMs).toBe(10_000);
});

test("overrides selected defaults while preserving the others", () => {
  const run = jest.fn();
  const options = createServiceMetricDependencies({ run, timeoutMs: 1000 });
  expect(options.run).toBe(run);
  expect(options.timeoutMs).toBe(1000);
  expect(options.readFile).toEqual(expect.any(Function));
  expect(options.socket).toEqual(expect.any(Function));
});
