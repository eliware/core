import { expect, test } from "@jest/globals";
import createSystemdEventTransitions from "../../../../src/backend/systemd/event/transitions.mjs";

test("tracks failures, stops, and restarts while suppressing duplicate events", () => {
  const transition = createSystemdEventTransitions(["named.service"]);
  const line = (message) => JSON.stringify({ UNIT: "named.service", MESSAGE: message });
  expect(transition(line("Failed to start Name Server."))?.event).toBe("failed");
  expect(transition(line("Failed to start Name Server."))).toBeNull();
  expect(transition(line("Stopped Name Server."))?.event).toBe("stopped");
  expect(transition(line("Stopped Name Server."))).toBeNull();
  expect(transition(line("Started Name Server."))?.event).toBe("restarted");
  expect(transition(line("Started Name Server."))).toBeNull();
});

test("ignores unrelated journal lines and ordinary starts", () => {
  const transition = createSystemdEventTransitions(["named.service"]);
  expect(transition("not JSON")).toBeNull();
  expect(
    transition(JSON.stringify({ UNIT: "named.service", MESSAGE: "Started Name Server." })),
  ).toBe(null);
});
