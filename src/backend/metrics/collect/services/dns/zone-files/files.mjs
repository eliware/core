export default function filterDnsZoneFiles(entries) {
  return entries.filter(
    (entry) => typeof entry === "string" || (!entry.isDirectory?.() && !entry.isSymbolicLink?.()),
  );
}
