import getRequiredRouterFiles from "./profile.mjs";

export default function validateProfile(files, repositoryName) {
  if (repositoryName === undefined) return [];
  const errors = [];
  for (const file of getRequiredRouterFiles()) {
    if (!files.includes(file))
      errors.push(`FAIL required router configuration is missing: ${file}.`);
  }
  return errors;
}
