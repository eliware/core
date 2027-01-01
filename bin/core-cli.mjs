#!/usr/bin/env node
import registerAuditOutput from "../src/backend/audit-output.mjs";
import packageJson from "../package.json" with { type: "json" };
import runCli from "../src/cli.mjs";

registerAuditOutput(console.error);

process.exitCode = await runCli(process.argv.slice(2), {
  version: packageJson.version,
  write: (text) => process.stdout.write(`${text}\n`),
});
