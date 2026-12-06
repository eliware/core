import validateSoaTarget from "./targets/soa.mjs";
import validateNameserverTarget from "./targets/nameserver.mjs";
import validateAliasTarget from "./targets/alias.mjs";
import validateMailExchangeTarget from "./targets/mail-exchange.mjs";
import validateServiceTarget from "./targets/service.mjs";

export default function validateTargetRecord(type, fields) {
  const validate = {
    SOA: validateSoaTarget,
    NS: validateNameserverTarget,
    PTR: validateAliasTarget,
    CNAME: validateAliasTarget,
    MX: validateMailExchangeTarget,
    SRV: validateServiceTarget,
  }[type];
  return validate ? validate(type, fields) : null;
}
