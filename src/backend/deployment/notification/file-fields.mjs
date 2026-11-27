import escapeMarkdown from "./escape.mjs";

export default function formatChangedFileFields(groups) {
  return groups.map(({ label, files }) => {
    const listed = files.slice(0, 12).map(escapeMarkdown).join("\n");
    const remaining = files.length - 12;
    const remainder =
      remaining > 0 ? `\nAnd ${remaining} more ${remaining === 1 ? "file" : "files"}.` : "";
    return { name: `${label} (${files.length})`, value: `${listed}${remainder}` };
  });
}
