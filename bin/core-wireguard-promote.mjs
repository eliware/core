import { execFile } from "node:child_process";
import { promisify } from "node:util";
import loadEnvironment from "../src/backend/environment-loader.mjs";
import parseWireguardPolicy from "../src/backend/peer/wireguard/policy.mjs";
import createWireguardCache from "../src/backend/peer/wireguard/cache.mjs";
import applyWireguardEndpoint from "../src/backend/peer/wireguard/promote.mjs";

const execute = promisify(execFile);
loadEnvironment();
try {
  const policy = parseWireguardPolicy(process.env.CORE_WIREGUARD_POLICY);
  console.log(
    await applyWireguardEndpoint({
      policy,
      directory: createWireguardCache().directory,
      run: execute,
    }),
  );
} catch {
  console.error("Core could not apply the WireGuard endpoint.");
  process.exitCode = 1;
}
