import validatePeerEndpoint from "./endpoint.mjs";
import parsePeerRuntimeSettings from "./settings.mjs";

export default function parsePeerSettings(application) {
  return {
    ...validatePeerEndpoint(application),
    ...parsePeerRuntimeSettings(application),
  };
}
