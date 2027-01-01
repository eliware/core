import findAffectedComponents from "../../service-catalog/affected-components.mjs";
import parseChangedPaths from "./catalog/changed-paths.mjs";

export default async function planCatalogActions({
  serviceUnit = "core.service",
  catalog,
  repositoryPath,
  previousCommit,
  run,
}) {
  const result = await run("git", ["diff", "--name-status", "-z", previousCommit, "HEAD", "--"], {
    cwd: repositoryPath,
    encoding: "utf8",
  });
  const files = parseChangedPaths(result.stdout);
  const units = new Map();
  const configuration = [];
  for (const file of files) {
    if (file === "core-catalog.yaml") continue;
    const match =
      /^etc\/systemd\/system\/([a-zA-Z0-9_@:.\\-]+\.(?:timer|service))(?:\.d\/[^/]+\.conf)?$/u.exec(
        file,
      );
    if (!match) {
      configuration.push(file);
      continue;
    }
    const unit = match[1];
    if (!units.has(unit)) units.set(unit, []);
    units.get(unit).push(file);
  }
  const selected = new Map();
  for (const { action } of findAffectedComponents(catalog, configuration)) {
    selected.set(action.unit, { ...action, operation: "reload-or-restart" });
  }
  for (const [unit, paths] of units) {
    for (const { action } of findAffectedComponents(catalog, paths)) {
      if (action.unit === unit && action.operation === "restart") selected.set(unit, action);
    }
  }
  if (
    selected.has(serviceUnit) ||
    units.has(serviceUnit) ||
    configuration.some(
      (file) =>
        file === "package-lock.json" ||
        file === "npm-shrinkwrap.json" ||
        file.startsWith("node_modules/"),
    )
  ) {
    selected.set(serviceUnit, {
      ...selected.get(serviceUnit),
      unit: serviceUnit,
      operation: "restart",
    });
  }
  const actions = [...selected.values()];
  if (units.size) actions.unshift({ operation: "daemon-reload", units: [...units] });
  return actions;
}
