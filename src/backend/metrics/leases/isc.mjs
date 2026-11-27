import parseIscLeaseRecords from "./isc-records.mjs";

export default function countIscLeases(source, now) {
  const latest = new Map();
  for (const { address, expiresAt, startedAt, binding } of parseIscLeaseRecords(source)) {
    const previous = latest.get(address);
    if (
      !previous ||
      (startedAt === undefined && previous.startedAt === undefined) ||
      (startedAt !== undefined &&
        (previous.startedAt === undefined || startedAt >= previous.startedAt))
    ) {
      latest.set(address, {
        startedAt,
        active: binding === "active" && expiresAt !== undefined && expiresAt > now,
      });
    }
  }
  return [...latest.values()].filter(({ active }) => active).length;
}
