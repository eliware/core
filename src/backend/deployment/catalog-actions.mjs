import reloadUnits from "./catalog/reload-units.mjs";
import runDeploymentStep from "./step.mjs";

export default async function runCatalogActions({
  actions,
  repositoryPath,
  run,
  steps,
  onStart,
  prefix = "",
}) {
  for (const { operation, unit, units } of actions) {
    if (operation === "daemon-reload") {
      await reloadUnits({ units, repositoryPath, run, steps, onStart, prefix });
      continue;
    }
    const name = `${prefix}${operation} ${unit}`;
    await runDeploymentStep({
      name,
      command: "systemctl",
      args: [operation, unit],
      repositoryPath,
      run,
      steps,
      onStart,
    });
  }
}
