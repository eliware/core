import * as fileSystem from "node:fs";
import getPersistedStatusPaths from "./status-path.mjs";
import createStatusPersistence from "./status/persistence.mjs";

export default function createPersistedStatus(repositoryPath, fs = fileSystem) {
  return createStatusPersistence(getPersistedStatusPaths(repositoryPath, fs), fs);
}
