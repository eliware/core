import verifyGitHubSignature from "../github-signature.mjs";

export default function validateWebhookPayload(request, secret) {
  if (!/^application\/json(?:\s*;|$)/iu.test(request.headers["content-type"] ?? ""))
    return { status: 415, body: { error: "Webhook content type must be application/json." } };
  if (
    !verifyGitHubSignature({
      body: request.rawBody,
      signature: request.headers["x-hub-signature-256"],
      secret,
    })
  )
    return { status: 401, body: { error: "Webhook signature is invalid." } };
  if (!request.body || typeof request.body !== "object" || Array.isArray(request.body))
    return { status: 400, body: { error: "Webhook body must be a JSON object." } };
  return null;
}
