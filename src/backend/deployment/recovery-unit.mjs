import replayPreviousConfiguration from "./recovery/replay/actions.mjs";
import restorePreviousCommit from "./recovery/restore-commit.mjs";

export default async function recoverDeployment({
  run,
  repositoryPath,
  previousCommit,
  reloadStarted,
  steps,
  catalogActions,
}) {
  const recovery = await restorePreviousCommit({ run, repositoryPath, previousCommit, steps });
  if (reloadStarted && !recovery) {
    return replayPreviousConfiguration({ run, repositoryPath, steps, catalogActions });
  }
  return recovery;
}
