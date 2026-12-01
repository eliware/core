import validateConfigFiles from "../preflight-config.mjs";

export default function validateRepositoryConfiguration(root, files, options = {}) {
  const { validator = validateConfigFiles, ...validatorOptions } = options;
  return validator(root, files, validatorOptions);
}
