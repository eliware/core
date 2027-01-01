import audit from "./audit.mjs";
import createDeliveryTracker from "./webhook/deliveries.mjs";
import validateWebhookRequest from "./webhook/request-validation.mjs";

export default function registerWebhookRoutes(
  server,
  { secret, branch = "main", enabled = true, deployment, maximumRememberedDeliveries = 1000 },
) {
  const deliveries = createDeliveryTracker(maximumRememberedDeliveries);

  server.post("/api/github/webhook", async (request, reply) => {
    const validation = validateWebhookRequest(request, { secret, branch, enabled });
    if (validation.status) {
      audit("webhook", "deploy", branch, validation.status);
      return reply.code(validation.status).send(validation.body);
    }
    const { delivery } = validation;
    if (deliveries.isAccepted(delivery)) {
      audit("github", "deploy", branch, "duplicate");
      return reply.code(202).send({ accepted: false, reason: "duplicate delivery" });
    }
    const result = deployment.start(delivery, request.body);
    audit("github", "deploy", validation.body.after, result.accepted ? "accepted" : "denied", {
      operationId: result.runId,
    });
    if (!result.accepted) {
      if (result.status === "busy") {
        deliveries.remember(delivery, "busy");
      }
      if (result.status === "unavailable" || result.status === "unconfigured")
        return reply.code(503).send(result);
      return reply.code(409).send(result);
    }
    deliveries.remember(delivery, "accepted");
    return reply.code(202).send(result);
  });
}
