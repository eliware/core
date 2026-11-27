import readSocket from "../../../socket-reader.mjs";

export default function readServiceSocket(path, timeoutMs, connect) {
  return readSocket(path, timeoutMs, connect);
}
