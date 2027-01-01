import { readFileSync } from "node:fs";
import audit from "./audit.mjs";

export default function requireEnforcing(operation, read = readFileSync) {
  try {
    if (read("/sys/fs/selinux/enforce", "utf8").trim() === "1") return;
  } catch {}
  audit("local", operation, "SELinux", "denied");
  throw new Error("Core requires SELinux in enforcing mode.");
}
