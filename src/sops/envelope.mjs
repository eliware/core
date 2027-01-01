import { parse } from "yaml";
const encrypted =
  /^ENC\[AES256_GCM,data:[A-Za-z0-9+/=]+,iv:[A-Za-z0-9+/=]+,tag:[A-Za-z0-9+/=]+,type:str\]$/u;
export default function envelope(source) {
  JSON.parse(source);
  const { data, sops, ...extra } = parse(source, { maxAliasCount: 0, prettyErrors: false });
  if (
    typeof data !== "string" ||
    Object.keys(extra).length ||
    !encrypted.test(data) ||
    !encrypted.test(sops.mac) ||
    !["age,lastmodified,mac,version", "age,lastmodified,mac,unencrypted_suffix,version"].includes(
      Object.keys(sops).sort().join(),
    ) ||
    (sops.unencrypted_suffix !== undefined && sops.unencrypted_suffix !== "_unencrypted") ||
    !/^\d+\.\d+\.\d+$/u.test(sops.version) ||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/u.test(sops.lastmodified)
  )
    throw new Error("Invalid encrypted document.");
  const recipients = sops.age.map(({ recipient, enc, ...unknown }) => {
    if (
      Object.keys(unknown).length ||
      !/^age1(?:[a-z0-9]{58}|pq1[a-z0-9]{1952})$/u.test(recipient) ||
      !/^-----BEGIN AGE ENCRYPTED FILE-----\n[A-Za-z0-9+/=\n]+\n-----END AGE ENCRYPTED FILE-----\n?$/u.test(
        enc,
      )
    )
      throw new Error("Invalid age recipient.");
    return recipient;
  });
  if (recipients.length < 2 || new Set(recipients).size !== recipients.length)
    throw new Error("Separate router and recovery recipients are required.");
  return recipients.sort();
}
