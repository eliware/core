import parseDnsRecordMetadata from "../../../../dns/zone/record/metadata.mjs";

const supportedRecordTypes = new Set([
  "SOA",
  "NS",
  "A",
  "AAAA",
  "PTR",
  "CNAME",
  "MX",
  "TXT",
  "SRV",
  "CAA",
]);

function isDnsTtl(value) {
  return /^(?:\d+[wdhms]?)+$/iu.test(value ?? "");
}

export default function parseDnsRecordOptions(tokens) {
  const metadata = parseDnsRecordMetadata(tokens);
  const options = tokens.slice(1, metadata.typeIndex);
  const type = metadata.type ?? tokens[metadata.typeIndex]?.toUpperCase();
  if (
    options.length > 2 ||
    options.some(
      (value) =>
        !isDnsTtl(value) &&
        (typeof value !== "string" || !["IN", "CH", "HS"].includes(value.toUpperCase())),
    ) ||
    !supportedRecordTypes.has(type)
  )
    return null;
  return { typeIndex: metadata.typeIndex, type };
}
