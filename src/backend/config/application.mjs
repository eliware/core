import validateBranch from "./branch.mjs";
import validateDiscordUrl from "./discord-url.mjs";
import parseHealthUnits from "./health-units.mjs";
import parseSnowflakeOptions from "./snowflake.mjs";
import parseEndpoints from "./endpoints.mjs";
import loadCatalog from "./catalog.mjs";
import validateDashboardUrl from "./dashboard-url.mjs";

function parsePeerSettings(application) {
  const peerUrl = application.peerUrl;
  const peerToken = application.peerToken;
  if (peerUrl && !peerToken) throw new TypeError("CORE_PEER_TOKEN is required with CORE_PEER_URL.");
  if (peerToken && !peerUrl) throw new TypeError("CORE_PEER_URL is required with CORE_PEER_TOKEN.");
  if (peerUrl) {
    const parsed = new URL(peerUrl);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.hash)
      throw new TypeError("CORE_PEER_URL must be an HTTPS URL without credentials or a fragment.");
    if (!parsed.pathname.endsWith("/api/peer/status"))
      throw new TypeError("CORE_PEER_URL must end with /api/peer/status.");
  }
  const interval = Number(application.peerPollIntervalMs ?? 45_000);
  if (!Number.isInteger(interval) || interval < 5_000 || interval > 300_000)
    throw new TypeError("CORE_PEER_POLL_INTERVAL_MS must be an integer from 5000 through 300000.");
  return {
    routerName: application.routerName || "Core router",
    peerUrl,
    peerToken,
    peerPollIntervalMs: interval,
  };
}

export default function loadApplicationSettings(application) {
  const { tcpEndpoint, webhookEndpoint } = parseEndpoints(
    application.port,
    application.webhookPort,
  );
  return {
    tcpEndpoint,
    dashboardUrl: validateDashboardUrl(application.dashboardUrl, tcpEndpoint),
    webhookEndpoint,
    logLevel: application.logLevel,
    repositoryPath: application.repositoryPath,
    githubWebhookSecret: application.githubWebhookSecret,
    discordWebhookUrl: validateDiscordUrl(application.discordWebhookUrl),
    githubBranch: validateBranch(application.githubBranch),
    healthUnits: parseHealthUnits(application.healthUnits),
    catalog: loadCatalog(application.repositoryPath ?? process.cwd()),
    snowflake: parseSnowflakeOptions({
      SNOWFLAKE_WORKER_ID: application.workerId,
      SNOWFLAKE_PROCESS_ID: application.processId,
    }),
    ...parsePeerSettings(application),
  };
}
