import validateApplicationEndpoints from "./endpoints.mjs";
import validateApplicationOptions from "./options.mjs";

export default function validateApplicationSettings(application) {
  return {
    ...validateApplicationEndpoints(application),
    ...validateApplicationOptions(application),
  };
}
