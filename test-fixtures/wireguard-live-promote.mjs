import { execFile } from "node:child_process";
import { promisify } from "node:util";
import applyWireguardEndpoint from "../src/backend/peer/wireguard/promote.mjs";
import parseWireguardPolicy from "../src/backend/peer/wireguard/policy.mjs";

const result = await applyWireguardEndpoint({
  policy: parseWireguardPolicy(process.env.CORE_FIXTURE_POLICY),
  directory: process.env.CORE_FIXTURE_CACHE,
  run: promisify(execFile),
});
console.log(result);
