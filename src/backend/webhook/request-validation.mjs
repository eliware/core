import validateWebhookConfiguration from "./configuration.mjs";
import validateWebhookPayload from "./payload.mjs";
import validateWebhookEvent from "./event.mjs";

export default function validateWebhookRequest(
  request,
  { secret, branch = "main", enabled = true } = {},
) {
  const unavailable = validateWebhookConfiguration({ secret, enabled });
  if (unavailable) return unavailable;
  const invalidPayload = validateWebhookPayload(request, secret);
  if (invalidPayload) return invalidPayload;
  return validateWebhookEvent(request, branch);
}
