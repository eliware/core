import verifyGitHubSignature from "../github-signature.mjs";

export default function validateWebhookRequest(
  request,
  { secret, branch = "main", enabled = true } = {},
) {
  if (!enabled || !secret) return { status: 503, body: { error: "Webhook is not configured." } };
  if (!/^application\/json(?:\s*;|$)/iu.test(request.headers["content-type"] ?? "")) {
    return {
      status: 415,
      body: { error: "Webhook content type must be application/json." },
    };
  }
  if (
    !verifyGitHubSignature({
      body: request.rawBody,
      signature: request.headers["x-hub-signature-256"],
      secret,
    })
  ) {
    return { status: 401, body: { error: "Webhook signature is invalid." } };
  }
  if (!request.body || typeof request.body !== "object" || Array.isArray(request.body)) {
    return { status: 400, body: { error: "Webhook body must be a JSON object." } };
  }

  const event = request.headers["x-github-event"];
  if (event !== "push") return { status: 202, body: { accepted: false, reason: "event ignored" } };
  const delivery = request.headers["x-github-delivery"];
  if (typeof delivery !== "string" || delivery.length > 100) {
    return { status: 400, body: { error: "Webhook delivery ID is invalid." } };
  }
  if (request.body.ref !== `refs/heads/${branch}`) {
    return { status: 202, body: { accepted: false, reason: "branch ignored" } };
  }
  return { delivery, body: request.body };
}
