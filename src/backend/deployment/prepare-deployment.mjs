import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import deploySecrets from "../../sops/deploy.mjs";
import approvedRevision from "./approved-revision.mjs";
import router from "../../manifest/router.mjs";
import validateDeploymentRepository from "./validate-repository.mjs";
import reloadConfiguration from "./reload-configuration.mjs";

function installedDependencies(repositoryPath) {
  const lock = join(repositoryPath, "node_modules", ".package-lock.json");
  return existsSync(lock) ? readFileSync(lock, "utf8") : null;
}

export default async function prepareDeployment({
  repositoryPath,
  branch,
  revision,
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
  const previousCommit = await validateDeploymentRepository({ run, repositoryPath, branch });
  const target = await approvedRevision({ revision, branch, repositoryPath, run, runStep });
  state.previousCommit = previousCommit;
  await runStep("apply approved revision", "git", ["merge", "--ff-only", target]);
  const head = await run("git", ["rev-parse", "HEAD"], { cwd: repositoryPath });
  if (head.stdout.trim() !== target)
    throw new Error("The checkout differs from the signed revision.");
  await verifyCleanWorktree("apply approved revision");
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
  const dependencies = installedDependencies(repositoryPath);
  state.dependenciesAttempted = true;
  await runStep("npm ci --include=dev", "npm", ["ci", "--include=dev"]);
  await verifyCleanWorktree("npm ci --include=dev");
  await runStep("npm test", "npm", ["test"]);
  await verifyCleanWorktree("npm test");
  await runStep("npm run preflight", "npm", ["run", "preflight"]);
  await verifyCleanWorktree("npm run preflight");
  state.environmentChanged =
    deploySecrets(repositoryPath, target) || dependencies !== installedDependencies(repositoryPath);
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
