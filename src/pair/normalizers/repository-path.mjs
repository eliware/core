export default function normalizeRepositoryPaths(text, repositoryName) {
  if (!repositoryName) return text;
  // Escape the marker in source text before inserting the repository marker.
  return text.replaceAll("\0", "\0\0").replaceAll(`/eliware/${repositoryName}/`, "/eliware/\0R/");
}
