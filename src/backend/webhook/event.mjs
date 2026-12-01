export default function validateWebhookEvent(request, branch = "main") {
  if (request.headers["x-github-event"] !== "push")
    return { status: 202, body: { accepted: false, reason: "event ignored" } };
  const delivery = request.headers["x-github-delivery"];
  if (typeof delivery !== "string" || delivery.length > 100)
    return { status: 400, body: { error: "Webhook delivery ID is invalid." } };
  if (request.body.ref !== `refs/heads/${branch}`)
    return { status: 202, body: { accepted: false, reason: "branch ignored" } };
  return { delivery, body: request.body };
}
