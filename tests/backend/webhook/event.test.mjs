import { expect, test } from "@jest/globals";
import validateWebhookEvent from "../../../src/backend/webhook/event.mjs";

const validRequest = () => ({
  headers: { "x-github-event": "push", "x-github-delivery": "delivery-1" },
  body: { ref: "refs/heads/main", after: "a".repeat(40) },
});

test("accepts a push for the configured branch", () => {
  expect(validateWebhookEvent(validRequest())).toEqual({
    delivery: "delivery-1",
    body: { ref: "refs/heads/main", after: "a".repeat(40) },
  });
});

test.each([
  [{ headers: { "x-github-event": "ping" } }, 202],
  [{ headers: { "x-github-delivery": "x".repeat(101) } }, 400],
  [{ body: { ref: "refs/heads/other" } }, 202],
])("filters ignored events and invalid deliveries", (overrides, status) => {
  const request = validRequest();
  Object.assign(request.headers, overrides.headers);
  if (overrides.body) request.body = overrides.body;
  expect(validateWebhookEvent(request)).toMatchObject({ status });
});

test("rejects a push without an approved revision", () => {
  const request = validRequest();
  delete request.body.after;
  expect(validateWebhookEvent(request).status).toBe(400);
});
