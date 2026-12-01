export default function validateWebhookConfiguration({ secret, enabled = true } = {}) {
  if (!enabled || !secret) return { status: 503, body: { error: "Webhook is not configured." } };
  return null;
}
