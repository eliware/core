import * as fs from "node:fs";
import { isIPv4 } from "node:net";
import checkPath from "../sops/path.mjs";

export default function policy(io = fs) {
  const path = "/etc/NetworkManager/core-wan.json";
  checkPath(io, path, true);
  const {
    device,
    gateway,
    metric,
    repairMissing = false,
    repairFrom = [],
    ...extra
  } = JSON.parse(io.readFileSync(path, "utf8"));
  if (
    Object.keys(extra).length ||
    typeof device !== "string" ||
    !/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,14}$/u.test(device) ||
    !isIPv4(gateway) ||
    !Number.isInteger(metric) ||
    metric < 1 ||
    metric > 4294967295 ||
    typeof repairMissing !== "boolean" ||
    !Array.isArray(repairFrom) ||
    !repairFrom.every(isIPv4)
  )
    throw new Error("Invalid WAN policy.");
  return { device, gateway, metric, repairMissing, repairFrom };
}
