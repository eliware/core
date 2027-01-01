import { existsSync, readFileSync } from "node:fs";
import { config } from "dotenv";

export default function loadEnvironment(exists = existsSync, read = readFileSync) {
  const path = "/etc/eliware/core/router.env";
  if (exists(path)) {
    if (config({ quiet: true, path }).error)
      throw new Error("Core could not read the managed environment.");
    return;
  }
  const state = "/etc/eliware/core/secret-state.json";
  if (exists(state) && JSON.parse(read(state, "utf8")).environment)
    throw new Error("The managed environment is missing.");
  config({ quiet: true });
}
