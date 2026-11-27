import getRepositoryStatus from "./repository-status.mjs";

export default async function verifyDeploymentWorktree({
  afterStep,
  repositoryPath,
  run,
  steps,
  onStart,
}) {
  const name = `git status after ${afterStep}`;
  const result = { name, status: "running", internal: true };
  steps.push(result);
  onStart(afterStep, steps);
  try {
    if (await getRepositoryStatus(run, repositoryPath))
      throw new Error(`Configuration repository has uncommitted changes after ${afterStep}.`);
    result.status = "passed";
  } catch (error) {
    result.status = "failed";
    result.detail = String(error?.message ?? error).slice(0, 300);
    onStart(afterStep, steps);
    throw Object.assign(new Error(`Repository check after ${afterStep} failed: ${result.detail}`), {
      cause: error,
      stepName: afterStep,
    });
  }
}
