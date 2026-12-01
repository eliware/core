import registerAssetRoutes from "./asset/routes.mjs";

export default function registerWebRoutes(server, options) {
  registerAssetRoutes(server, options);
  server.setNotFoundHandler((_request, reply) =>
    reply.code(404).type("text/plain").send("Not found"),
  );
}
