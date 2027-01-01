import { execFileSync } from "node:child_process";
import checkIndex from "../src/sops/index-check.mjs";
try {
  checkIndex(execFileSync);
} catch {
  console.error("Core rejected the staged files. Check the secret policy.");
  process.exitCode = 1;
}
