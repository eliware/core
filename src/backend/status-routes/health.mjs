export default function registerHealthRoutes(server, { isReady = () => true } = {}) {
  server.get("/health", async (_request, reply) => reply.send({ status: "ok" }));
  server.get("/ready", async (_request, reply) =>
    isReady() ? reply.send({ status: "ready" }) : reply.code(503).send({ status: "starting" }),
  );
}
