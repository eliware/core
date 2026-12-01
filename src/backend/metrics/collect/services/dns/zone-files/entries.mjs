export default function selectDnsZoneFileEntries(entries) {
  const files = [];
  for (const entry of entries) {
    const fileName = typeof entry === "string" ? entry : entry.name;
    if (!fileName || fileName.startsWith(".")) continue;
    files.push(fileName);
  }
  return files;
}
