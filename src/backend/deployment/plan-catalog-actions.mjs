import findAffectedComponents from "../../service-catalog/affected-components.mjs";
import listCatalogActions from "../../service-catalog/actions.mjs";
import parseChangedPaths from "./catalog/changed-paths.mjs";

export default async function planCatalogActions({ catalog, repositoryPath, previousCommit, run }) {
  const result = await run("git", ["diff", "--name-status", "-z", previousCommit, "HEAD", "--"], {
    cwd: repositoryPath,
    encoding: "utf8",
  });
  const files = parseChangedPaths(result.stdout);
  const units = new Map();
  const configuration = [];
  for (const file of files) {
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
  const affected = new Set(findAffectedComponents(catalog, configuration));
  const components = findAffectedComponents(catalog, files).filter(
    (component) =>
      affected.has(component) ||
      (component.action.operation === "restart" &&
        units
          .get(component.action.unit)
          ?.some((file) => findAffectedComponents(catalog, [file]).includes(component))),
  );
  const actions = listCatalogActions(components);
  if (units.size) actions.unshift({ operation: "daemon-reload", units: [...units] });
  return actions;
}
