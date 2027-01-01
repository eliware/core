import registerAccess from "../access/routes.mjs";
import registerHealthRoutes from "./status-routes/health.mjs";
import registerStatusApiRoutes from "./status-routes/status.mjs";

export default function registerStatusRoutes(server, options = {}) {
  registerAccess(server, options);
  registerHealthRoutes(server, options);
  registerStatusApiRoutes(server, options);
}
