export default function mapLeaseSummary(format, result) {
  const response = { totals: { activeLeases: result.activeLeases } };
  if (format === "kea-csv") response.subnets = result.subnets;
  return response;
}
