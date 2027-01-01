import runCatalogActions from "../catalog-actions.mjs";
import planCatalogActions from "../plan-catalog-actions.mjs";
import isCoreRestart from "../core/is-restart.mjs";

export default async function reloadCatalogConfiguration({
  catalog,
  repositoryPath,
  previousCommit,
  serviceUnit,
  run,
  steps,
  onStart,
  onPlan,
  onReloadStart,
}) {
  const actions = await planCatalogActions({
    serviceUnit,
    catalog,
    repositoryPath,
    previousCommit,
    run,
  });
  onPlan(actions);
  if (!actions.length) return { actions, started: false };
  onReloadStart();
  const ordinaryActions = actions.filter((action) => !isCoreRestart(action, serviceUnit));
  await runCatalogActions({ actions: ordinaryActions, repositoryPath, run, steps, onStart });
  return { actions, started: ordinaryActions.length > 0 };
}
