import isDnsRecordType from "./types.mjs";

function isDnsTtl(value) {
  return /^(?:\d+[wdhms]?)+$/iu.test(value ?? "");
}

export default function parseDnsRecordMetadata(tokens, sourceLine = "") {
  const omittedOwner = /^\s/u.test(sourceLine);
  const start = omittedOwner ? 0 : 1;
  const typeIndex = tokens.findIndex((token, index) => index >= start && isDnsRecordType(token));
  if (typeIndex < 0 || !tokens[typeIndex + 1]) return { omittedOwner, typeIndex };
  const options = tokens.slice(start, typeIndex);
  return {
    omittedOwner,
    typeIndex,
    type: tokens[typeIndex].toUpperCase(),
    ttl: options.find(isDnsTtl) ?? null,
    class:
      options.find(
        (token) => typeof token === "string" && ["IN", "CH", "HS"].includes(token.toUpperCase()),
      ) ?? "IN",
    data: tokens.slice(typeIndex + 1).join(" "),
  };
}
