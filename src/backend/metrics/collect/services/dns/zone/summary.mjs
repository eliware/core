export default function summarizeDnsZones(zones) {
  return {
    zoneCount: zones.length,
    recordCount: zones.reduce((total, zone) => total + zone.recordCount, 0),
    zones,
  };
}
