import { expect, test } from "@jest/globals";
import classifyJournalMessage from "../../../../src/backend/systemd/journal/classification.mjs";

test.each([
  ["Failed to start Name Server.", "failed"],
  ["named.service: Main process exited", "failed"],
  ["named.service: Failed with result 'exit-code'", "failed"],
  ["Scheduled restart job, restart counter is at 1.", "failed"],
  ["Stopping Name Server.", "stopped"],
  ["Stopped Name Server.", "stopped"],
  ["Starting Name Server.", "started"],
  ["Started Name Server.", "started"],
  ["Routine service output", null],
])("classifies the journal message %s", (message, event) => {
  expect(classifyJournalMessage(message)).toBe(event);
});
