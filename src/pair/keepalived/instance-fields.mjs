import readInstanceId from "./instance/id.mjs";
import readInstanceState from "./instance/state.mjs";
import readInstancePriority from "./instance/priority.mjs";
import readInstanceSource from "./instance/source.mjs";
import readInstancePeer from "./instance/peer.mjs";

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
