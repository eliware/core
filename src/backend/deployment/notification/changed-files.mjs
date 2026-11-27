export default function collectChangedFiles(commits) {
  return [
    ["New", "added"],
    ["Modified", "modified"],
    ["Deleted", "removed"],
  ].flatMap(([label, property]) => {
    const files = [
      ...new Set(
        commits.flatMap((commit) => (Array.isArray(commit?.[property]) ? commit[property] : [])),
      ),
    ].filter((file) => typeof file === "string");
    return files.length ? [{ label, files }] : [];
  });
}
