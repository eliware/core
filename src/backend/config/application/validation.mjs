import validateBranch from "../branch.mjs";
import validateDiscordUrl from "../discord-url.mjs";
import parseHealthUnits from "../health-units.mjs";
import parseSnowflakeOptions from "../snowflake.mjs";
import parseEndpoints from "../endpoints.mjs";
import validateDashboardUrl from "../dashboard-url.mjs";
import parsePeerSettings from "../peer-settings.mjs";

export default function validateApplicationSettings(application) {
  const { tcpEndpoint, webhookEndpoint } = parseEndpoints(
    application.port,
    application.webhookPort,
  );
  return {
    tcpEndpoint,
    dashboardUrl: validateDashboardUrl(application.dashboardUrl, tcpEndpoint),
    webhookEndpoint,
    discordWebhookUrl: validateDiscordUrl(application.discordWebhookUrl),
    githubBranch: validateBranch(application.githubBranch),
    healthUnits: parseHealthUnits(application.healthUnits),
    snowflake: parseSnowflakeOptions({
      SNOWFLAKE_WORKER_ID: application.workerId,
      SNOWFLAKE_PROCESS_ID: application.processId,
    }),
    ...parsePeerSettings(application),
  };
}
