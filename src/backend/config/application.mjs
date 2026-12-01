import loadCatalog from "./application/catalog.mjs";
import validateApplicationSettings from "./application/validation.mjs";

export default function loadApplicationSettings(application) {
  return {
    ...validateApplicationSettings(application),
    logLevel: application.logLevel,
    repositoryPath: application.repositoryPath,
    githubWebhookSecret: application.githubWebhookSecret,
    catalog: loadCatalog(application.repositoryPath ?? process.cwd()),
  };
}
