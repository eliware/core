export default function selectHealthUnits(configuration) {
  const catalogHealthUnits =
    configuration.catalog?.components.map(({ health }) => health.unit) ?? [];
  return [...new Set([...catalogHealthUnits, ...(configuration.healthUnits ?? [])])];
}
