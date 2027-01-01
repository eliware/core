import router from "../../manifest/router.mjs";
import validateDeploymentRepository from "./validate-repository.mjs";
import reloadConfiguration from "./reload-configuration.mjs";

export default async function prepareDeployment({
  repositoryPath,
  branch,
  run,
  readVersion,
  loadCatalog,
  serviceUnit,
  runStep,
  verifyCleanWorktree,
  steps,
  state,
  onStart,
}) {
  state.previousCommit = await validateDeploymentRepository({ run, repositoryPath, branch });
  await runStep("git pull", "git", ["pull"]);
  await verifyCleanWorktree("git pull");
  const review = await router(repositoryPath, "deployment", run).catch(() => {
    throw new Error("Router manifest validation or inspection failed.");
  });
  if (review)
    steps.push({
      name: "inspect router manifest",
      status: "passed",
      detail: review.changes.length + " differences require review.",
    });
  state.previousCoreVersion = await readVersion(repositoryPath);
  state.dependenciesAttempted = true;
  await runStep("npm ci --include=dev", "npm", ["ci", "--include=dev"]);
  await verifyCleanWorktree("npm ci --include=dev");
  await runStep("npm test", "npm", ["test"]);
  await verifyCleanWorktree("npm test");
  await runStep("npm run preflight", "npm", ["run", "preflight"]);
  await verifyCleanWorktree("npm run preflight");
  await reloadConfiguration({
    previousCommit: state.previousCommit,
    repositoryPath,
    run,
    loadCatalog,
    serviceUnit,
    runStep,
    steps,
    onPlan: (actions) => {
      state.catalogActions = actions;
    },
    onReloadStart: () => {
      state.reloadStarted = true;
    },
    onStart,
  });
}
