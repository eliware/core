import { isIPv4, BlockList } from "node:net";
import groupPolicy from "../transition/policy.mjs";
import checkPath from "../sops/path.mjs";

function valid(condition) {
  if (!condition) throw new Error("Invalid routing policy.");
}
function prefix(value) {
  const [ip, length, ...extra] = value.split("/");
  return isIPv4(ip) && /^(?:[0-9]|[12]\d|3[0-2])$/u.test(length) && !extra.length;
}
export default function policy(io, load = groupPolicy) {
  const file = "/etc/eliware/core/routing.json";
  checkPath(io, file, true);
  const { group, client, probe, peers, via, ...extra } = JSON.parse(io.readFileSync(file, "utf8"));
  const { route, lan, bindings, frr, peer } = load(io, group);
  valid(
    frr &&
      route &&
      lan &&
      bindings.some(([device]) => device === lan) &&
      !Object.keys(extra).length &&
      isIPv4(client) &&
      isIPv4(probe),
  );
  const range = new BlockList();
  const [network, bits] = route.split("/");
  range.addSubnet(network, Number(bits));
  valid(
    range.check(probe) &&
      !range.check(client) &&
      Array.isArray(peers) &&
      peers.length > 0 &&
      peers.length <= 32,
  );
  const ids = new Set();
  for (const { address, bfd, receive, advertise, ...unknown } of peers) {
    valid(
      isIPv4(address) &&
        !ids.has(address) &&
        typeof bfd === "boolean" &&
        !Object.keys(unknown).length,
    );
    ids.add(address);
    valid(Array.isArray(advertise) && advertise.every(prefix) && !advertise.includes(route));
    valid(
      Object.entries(receive).every(([key, hop]) => prefix(key) && key !== route && isIPv4(hop)),
    );
  }
  valid(peer === null ? via === null : ids.has(via));
  return { group, client, probe, peers, via, route, lan, bindings };
}
