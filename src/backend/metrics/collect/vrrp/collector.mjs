import refreshVrrpSnapshot from "./snapshot/refresher.mjs";
import readVrrpSnapshot from "./snapshot/reader.mjs";

export default async function collectVrrpSnapshot(metric, dependencies) {
  await refreshVrrpSnapshot(metric, dependencies);
  return readVrrpSnapshot(metric, dependencies);
}
