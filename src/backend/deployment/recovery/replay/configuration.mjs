import runCatalogActions from "../../catalog-actions.mjs";

export default async function replayConfiguration({ run, repositoryPath, steps, catalogActions }) {
  if (catalogActions) {
    await runCatalogActions({
      actions: catalogActions,
      repositoryPath,
      run,
      steps,
      onStart: () => {},
      prefix: "restore ",
    });
    return;
  }
  await run("npm", ["run", "reload"], {
    cwd: repositoryPath,
    timeout: 15 * 60_000,
    maxBuffer: 1024 * 1024,
  });
  steps.push({ name: "reload previous configuration", status: "passed" });
}
