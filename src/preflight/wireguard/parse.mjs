export default function parseWireguard(text) {
  const sections = [];
  const errors = [];
  let current;
  for (const line of text.split(/\r?\n/u)) {
    const heading = line.match(/^\s*\[(Interface|Peer)\]\s*$/u);
    if (heading) {
      current = { type: heading[1].toLowerCase(), settings: [] };
      sections.push(current);
      continue;
    }
    const clean = line.replace(/#.*$/u, "").trim();
    if (!clean) continue;
    const setting = clean.match(/^([A-Za-z][A-Za-z0-9]*)\s*=\s*(.*?)\s*$/u);
    if (!setting || !current) {
      errors.push(`invalid WireGuard setting ${clean}`);
      continue;
    }
    current.settings.push({ key: setting[1], value: setting[2] });
  }
  return { sections, errors };
}
