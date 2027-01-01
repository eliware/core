import registerAuditOutput from "../src/backend/audit-output.mjs";
import requireEnforcing from "../src/backend/enforcing.mjs";
import audit from "../src/backend/audit.mjs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import loadEnvironment from "../src/backend/environment-loader.mjs";
import parseWireguardPolicy from "../src/backend/peer/wireguard/policy.mjs";
import createWireguardCache from "../src/backend/peer/wireguard/cache.mjs";
import applyWireguardEndpoint from "../src/backend/peer/wireguard/promote.mjs";

registerAuditOutput(console.error);

const execute = promisify(execFile);
loadEnvironment();
try {
  const policy = parseWireguardPolicy(process.env.CORE_WIREGUARD_POLICY);
  if (policy) requireEnforcing("promote");
  const result = await applyWireguardEndpoint({
    policy,
    directory: createWireguardCache().directory,
    run: execute,
  });
  audit("local", "promote", policy?.interface ?? "wireguard", result);
  console.log(result);
} catch {
  audit("local", "promote", "wireguard", "failed");
  console.error("Core could not apply the WireGuard endpoint.");
  process.exitCode = 1;
}
