import parseEndpoints from "../endpoints.mjs";
import validateDashboardUrl from "../dashboard-url.mjs";

export default function validateApplicationEndpoints(application) {
  const { tcpEndpoint, webhookEndpoint } = parseEndpoints(
    application.port,
    application.webhookPort,
  );
  return {
    tcpEndpoint,
    dashboardUrl: validateDashboardUrl(application.dashboardUrl, tcpEndpoint),
    webhookEndpoint,
  };
}
