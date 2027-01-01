import audit from "../audit.mjs";
import recordDeploymentStep from "./step/result.mjs";

export default async function runDeploymentStep({
  name,
  command,
  args,
  repositoryPath,
  run,
  steps,
  onStart,
}) {
  onStart(name, steps);
  try {
    await run(command, args, {
      cwd: repositoryPath,
      timeout: 15 * 60_000,
      maxBuffer: 1024 * 1024,
    });
    audit("deployment", command, name, "passed");
    recordDeploymentStep(steps, name);
  } catch (error) {
    audit("deployment", command, name, "failed");
    throw recordDeploymentStep(steps, name, error);
  }
}
