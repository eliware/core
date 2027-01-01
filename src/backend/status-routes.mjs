import registerAccess from "../access/routes.mjs";
import registerHealthRoutes from "./status-routes/health.mjs";
import registerStatusApiRoutes from "./status-routes/status.mjs";

export default function registerStatusRoutes(server, options = {}) {
  const verifyStatus = registerAccess(server, options);
  registerHealthRoutes(server, options);
  registerStatusApiRoutes(server, { ...options, verifyStatus });
}
