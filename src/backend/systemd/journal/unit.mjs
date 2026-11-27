function fieldUnits(entry) {
  return [entry.UNIT, entry.OBJECT_SYSTEMD_UNIT, entry._SYSTEMD_UNIT].flatMap((value) =>
    Array.isArray(value) ? value : value ? [value] : [],
  );
}

export default function matchJournalUnit(entry, message, units) {
  const entryUnits = fieldUnits(entry);
  return units.find(
    (candidate) => entryUnits.includes(candidate) || message.startsWith(`${candidate}:`),
  );
}
