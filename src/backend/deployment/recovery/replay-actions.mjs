import runCatalogActions from "../catalog-actions.mjs";

export default async function replayPreviousConfiguration({
  run,
  repositoryPath,
  steps,
  catalogActions,
}) {
  try {
    if (catalogActions) {
      await runCatalogActions({
        actions: catalogActions,
        repositoryPath,
        run,
        steps,
        onStart: () => {},
        prefix: "restore ",
      });
    } else {
      await run("npm", ["run", "reload"], {
        cwd: repositoryPath,
        timeout: 15 * 60_000,
        maxBuffer: 1024 * 1024,
      });
      steps.push({ name: "reload previous configuration", status: "passed" });
    }
    return undefined;
  } catch (error) {
    steps.push({
      name: catalogActions ? "restore catalog actions" : "reload previous configuration",
      status: "failed",
      detail: String(error?.message ?? error).slice(0, 300),
    });
    return "Previous commit restored, but its reload failed.";
  }
}
