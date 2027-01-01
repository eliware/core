import fixture from "./credentials.mjs";
import { paired, catalog } from "./manifest.mjs";
export default function site() {
  const { records, fs } = fixture();
  const services = ["keepalived.service", "conntrackd.service", "wg-quick@wg0.service"];
  const manifest = {
    ...paired,
    interfaces: { ...paired.interfaces, tunnel: "wg0" },
    services,
    files: [],
  };
  const components = services.map((unit, i) => ({
    ...catalog.components[0],
    id: "unit-" + i,
    health: { type: "systemd", unit },
    action: { type: "systemd", operation: "restart", unit },
  }));
  const group = {
    id: "edge",
    members: [
      ["lan", "192.0.2.9"],
      ["wan", "198.51.100.9"],
    ],
    route: "10.1.0.0/16",
  };
  const policy = {
    version: 1,
    router: "lab-a",
    peer: "lab-b",
    groups: [group, { id: "second", members: [["wan", "198.51.100.10"]] }],
  };
  const save = () => {
    for (const [file, data] of [
      ["core-manifest.yaml", manifest],
      ["core-catalog.yaml", { version: 1, components }],
      ["transitions.json", policy],
    ])
      records.set("/etc/eliware/core/" + file, JSON.stringify(data));
  };
  save();
  return { fs, records, save, group, policy, manifest };
}
