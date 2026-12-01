import { createHmac } from "node:crypto";
import { expect, test } from "@jest/globals";
import validateWebhookPayload from "../../../src/backend/webhook/payload.mjs";

const secret = "test-secret";
const body = Buffer.from('{"ref":"refs/heads/main"}');

function request(overrides = {}) {
  return {
    ...overrides,
    headers: {
      "content-type": "application/json",
      "x-hub-signature-256": `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`,
      ...overrides.headers,
    },
    rawBody: overrides.rawBody ?? body,
    body: Object.hasOwn(overrides, "body") ? overrides.body : { ref: "refs/heads/main" },
  };
}

test("accepts a signed JSON object", () => {
  expect(validateWebhookPayload(request(), secret)).toBeNull();
});

test.each([
  [{ headers: { "content-type": "text/plain" } }, 415],
  [{ headers: { "x-hub-signature-256": "invalid" } }, 401],
  [{ body: [] }, 400],
])("rejects an invalid webhook payload", (overrides, status) => {
  expect(validateWebhookPayload(request(overrides), secret)).toMatchObject({ status });
});
