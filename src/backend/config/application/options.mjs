import validateBranch from "../branch.mjs";
import validateDiscordUrl from "../discord-url.mjs";
import parseHealthUnits from "../health-units.mjs";
import parseSnowflakeOptions from "../snowflake.mjs";
import parsePeerSettings from "../peer/validation.mjs";

export default function validateApplicationOptions(application) {
  return {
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
