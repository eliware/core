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
    recordDeploymentStep(steps, name);
  } catch (error) {
    throw recordDeploymentStep(steps, name, error);
  }
}
