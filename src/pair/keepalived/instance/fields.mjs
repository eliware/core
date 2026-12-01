import readInstanceId from "./id.mjs";
import readInstanceState from "./state.mjs";
import readInstancePriority from "./priority.mjs";
import readInstanceSource from "./source.mjs";
import readInstancePeer from "./peer.mjs";

export default function extractInstanceFields(body, validationBody) {
  return {
    id: readInstanceId(validationBody),
    state: readInstanceState(validationBody),
    priority: readInstancePriority(validationBody),
    source: readInstanceSource(validationBody),
    peer: readInstancePeer(validationBody),
    body,
    validationBody,
  };
}
