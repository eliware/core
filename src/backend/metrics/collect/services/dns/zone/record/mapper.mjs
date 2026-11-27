export default function mapDnsZoneRecord(tokens, fields) {
  const metadata = tokens.slice(fields.omittedOwner ? 0 : 1, fields.typeIndex);
  return {
    currentOwner: fields.currentOwner,
    record: {
      name: fields.name,
      type: fields.type,
      ttl: metadata.find((token) => /^\d+$/u.test(token)) ?? null,
      class:
        metadata.find((token) => ["IN", "CH", "HS"].includes(token.toUpperCase()))?.toUpperCase() ??
        "IN",
      data: tokens.slice(fields.typeIndex + 1).join(" "),
    },
  };
}
