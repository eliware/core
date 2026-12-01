export default function parseIscTime(value) {
  if (!value) return undefined;
  const timestamp = Date.parse(`${value.replaceAll("/", "-").replace(/\s+/u, "T")}Z`);
  return Number.isFinite(timestamp) ? timestamp : undefined;
}
