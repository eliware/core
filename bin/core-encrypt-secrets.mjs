import * as fs from "node:fs";
import { execFileSync } from "node:child_process";
import { hostname } from "node:os";
import encrypt from "../src/sops/encrypt.mjs";
import requireEnforcing from "../src/backend/enforcing.mjs";
try {
  if (
    process.getuid() !== 0 ||
    process.argv.length !== 3 ||
    !/^[1-9][0-9]*$/u.test(process.argv[2])
  )
    throw new Error();
  requireEnforcing("encrypt");
  encrypt({
    fs,
    run: execFileSync,
    host: hostname().split(".")[0],
    generation: Number(process.argv[2]),
  });
} catch {
  console.error("Core could not encrypt the selected files.");
  process.exitCode = 1;
}
