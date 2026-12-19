import resolvePeerToken from "./peer/token.mjs";

export default function loadApplicationEnvironment(environment) {
  return {
    port: environment.PORT,
    dashboardUrl: environment.CORE_DASHBOARD_URL,
    webhookPort: environment.WEBHOOK_PORT ?? "9301",
    logLevel: environment.LOG_LEVEL ?? "info",
    repositoryPath: environment.CORE_REPO_PATH,
    githubWebhookSecret: environment.GITHUB_WEBHOOK_SECRET,
    discordWebhookUrl: environment.DISCORD_WEBHOOK_URL,
    githubBranch: environment.CORE_GITHUB_BRANCH,
    healthUnits: environment.CORE_HEALTH_UNITS,
    workerId: environment.SNOWFLAKE_WORKER_ID,
    processId: environment.SNOWFLAKE_PROCESS_ID,
    routerName: environment.CORE_ROUTER_NAME,
    peerUrl: environment.CORE_PEER_URL,
    peerToken: resolvePeerToken(environment),
    peerPollIntervalMs: environment.CORE_PEER_POLL_INTERVAL_MS,
    wireguardPolicy: environment.CORE_WIREGUARD_POLICY,
  };
}
