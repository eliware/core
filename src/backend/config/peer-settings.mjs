import validatePeerEndpoint from "./peer/endpoint.mjs";
import parsePeerRuntimeSettings from "./peer/settings.mjs";

export default function parsePeerSettings(application) {
  return {
    ...validatePeerEndpoint(application),
    ...parsePeerRuntimeSettings(application),
  };
}
