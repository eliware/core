import approved from "./approved.mjs";
import { parse } from "yaml";
import findAffectedComponents from "../service-catalog/affected-components.mjs";

const identifier = /^[a-z][a-z0-9-]{0,62}$/u;
const fields = [
  "version",
  "platform",
  "host",
  "peer",
  "interfaces",
  "dependencies",
  "files",
  "services",
  "secrets",
  "obsolete",
];

function check(valid) {
  if (!valid) throw new Error("Invalid router manifest.");
}

function matches(value, pattern) {
  return typeof value === "string" && pattern.test(value);
}

function list(values, pattern) {
  check(Array.isArray(values) && values.every((value) => matches(value, pattern)));
  check(values.length === new Set(values).size);
  return values.toSorted();
}

export default function parseManifest(source, catalog) {
  const value = parse(source, { maxAliasCount: 0, prettyErrors: false });
  if (value.version === 0) {
    check(!Object.hasOwn(value, "host"));
    value.host = value.hostname;
    delete value.hostname;
    value.version = 1;
  }
  check(value.version === 1 && Object.keys(value).every((key) => fields.includes(key)));
  check(value.platform === "centos-stream-10" && matches(value.host, identifier));
  check(value.peer === null || (matches(value.peer, identifier) && value.peer !== value.host));
  check(
    value.interfaces && typeof value.interfaces === "object" && !Array.isArray(value.interfaces),
  );
  const roles = Object.keys(value.interfaces).sort();
  check(roles.length > 0 && roles.every((role) => identifier.test(role)));
  list(Object.values(value.interfaces), /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,14}$/u);
  value.interfaces = Object.fromEntries(roles.map((role) => [role, value.interfaces[role]]));
  value.dependencies = list(value.dependencies, /^[a-zA-Z0-9][a-zA-Z0-9+_.-]*$/u);
  value.secrets = list(value.secrets, identifier);
  value.services = list(value.services, /^[a-zA-Z0-9][a-zA-Z0-9_.@-]*\.service$/u);
  check(value.services.every((unit) => catalog.components.some((c) => c.health.unit === unit)));
  value.files = list(value.files, /^etc\//u);
  value.obsolete = list(value.obsolete, /^etc\//u);
  check(
    value.files.every(
      (file) => approved(file) && findAffectedComponents(catalog, [file]).length === 1,
    ),
  );
  check(value.obsolete.every((file) => approved(file) && !value.files.includes(file)));
  return value;
}
