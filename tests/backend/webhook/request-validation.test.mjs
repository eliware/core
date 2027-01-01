import { createHmac } from "node:crypto";
import { expect, test } from "@jest/globals";
import validateWebhookRequest from "../../../src/backend/webhook/request-validation.mjs";

const secret = "test-secret";
const bodyText = Buffer.from(JSON.stringify({ ref: "refs/heads/main", after: "a".repeat(40) }));

function request(overrides = {}) {
  const rawBody = overrides.rawBody ?? bodyText;
  const headers = Object.assign(
    {
      "content-type": "application/json",
      "x-hub-signature-256": `sha256=${createHmac("sha256", secret).update(rawBody).digest("hex")}`,
      "x-github-event": "push",
      "x-github-delivery": "delivery-1",
    },
    overrides.headers,
  );
  return {
    ...overrides,
    rawBody,
    body: Object.hasOwn(overrides, "body")
      ? overrides.body
      : { ref: "refs/heads/main", after: "a".repeat(40) },
    headers,
  };
}

test("accepts a signed push for the configured branch", () => {
  const input = request();
  expect(validateWebhookRequest(input, { secret })).toEqual({
    delivery: "delivery-1",
    body: input.body,
  });
});

test("uses disabled defaults when no options are provided", () => {
  expect(validateWebhookRequest(request())).toMatchObject({ status: 503 });
});

test.each([
  [{ enabled: false }, 503],
  [{ secret: "" }, 503],
  [{ headers: { "content-type": "text/plain" } }, 415],
  [{ headers: { "content-type": undefined } }, 415],
  [{ headers: { "x-hub-signature-256": "sha256=invalid" } }, 401],
  [{ body: null }, 400],
  [{ body: [] }, 400],
  [{ headers: { "x-github-event": "ping" } }, 202],
  [{ headers: { "x-github-delivery": undefined } }, 400],
  [{ headers: { "x-github-delivery": "x".repeat(101) } }, 400],
  [{ body: { ref: "refs/heads/other" } }, 202],
])("returns a response for rejected or ignored request data %j", (overrides, status) => {
  expect(validateWebhookRequest(request(overrides), { secret, ...overrides })).toMatchObject({
    status,
    body: expect.any(Object),
  });
});
