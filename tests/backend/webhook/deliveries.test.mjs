import { expect, test } from "@jest/globals";
import createDeliveryTracker from "../../../src/backend/webhook/deliveries.mjs";

test("detects accepted deliveries and allows busy deliveries to retry", () => {
  const tracker = createDeliveryTracker();
  tracker.remember("accepted-1", "accepted");
  tracker.remember("busy-1", "busy");
  expect(tracker.isAccepted("accepted-1")).toBe(true);
  expect(tracker.isAccepted("busy-1")).toBe(false);
  expect(tracker.isAccepted("unknown")).toBe(false);
});

test("forgets the oldest remembered delivery when the limit is reached", () => {
  const tracker = createDeliveryTracker(2);
  tracker.remember("first", "accepted");
  tracker.remember("second", "accepted");
  tracker.remember("third", "busy");
  expect(tracker.isAccepted("first")).toBe(false);
  expect(tracker.isAccepted("second")).toBe(true);
  expect(tracker.isAccepted("third")).toBe(false);
});
