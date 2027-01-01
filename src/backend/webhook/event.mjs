import validRevision from "./revision.mjs";
export default function validateWebhookEvent(request, branch = "main") {
  if (request.headers["x-github-event"] !== "push")
    return { status: 202, body: { accepted: false, reason: "event ignored" } };
  const delivery = request.headers["x-github-delivery"];
  if (typeof delivery !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/u.test(delivery))
    return { status: 400, body: { error: "Webhook delivery ID is invalid." } };
  if (request.body.ref !== `refs/heads/${branch}`)
    return { status: 202, body: { accepted: false, reason: "branch ignored" } };
  if (!validRevision(request.body.after))
    return { status: 400, body: { error: "Invalid push revision." } };
  return { delivery, body: request.body };
}
