import readRepositoryFile from "./preflight-config/read-repository-file.mjs";
import validateConfigFile from "./preflight-config/file/validator.mjs";
import validateProfile from "./preflight-config/profile-validator.mjs";
import isRouterFile from "./preflight-config/router-file.mjs";

export default function validateConfigFiles(
  root,
  files,
  { readFile, realPath, repositoryName } = {},
) {
  const errors = validateProfile(files, repositoryName);
  const routerFiles = files.filter(isRouterFile);
  for (const file of routerFiles) {
    let text;
    try {
      text = readRepositoryFile(root, file, readFile, realPath);
    } catch {
      errors.push(`FAIL ${file}: could not read the file.`);
      continue;
    }
    errors.push(...validateConfigFile(file, text, files, { readFile, realPath, root }));
  }
  return {
    lines: [`PASS Node.js configuration checks (${routerFiles.length} files)`],
    errors,
  };
}
