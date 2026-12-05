import createApiExampleResponse from "./response.mjs";
import registerApiExamplePostRoute from "./route-registration.mjs";

export default function registerApiExampleRoutes(server) {
  registerApiExamplePostRoute(server, (request, reply) =>
    reply.send(createApiExampleResponse(request)),
  );
}
