import collectChangedFiles from "./changed-files.mjs";
import formatChangedFileFields from "./file-fields.mjs";

export default function formatFileChanges(commits) {
  return formatChangedFileFields(collectChangedFiles(commits));
}
