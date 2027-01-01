import destination from "./destination.mjs";
import checkPath from "./path.mjs";
import envelope from "./envelope.mjs";
import replace from "./replace.mjs";

export default function encrypt({ fs, run, host, generation }) {
  const policyPath = "/etc/eliware/core/secret-policy.json";
  checkPath(fs, policyPath, true);
  const policy = JSON.parse(fs.readFileSync(policyPath, "utf8"));
  if (
    host !== policy.host ||
    !Number.isSafeInteger(generation) ||
    generation < 1 ||
    generation < policy.minimum ||
    !policy.files.length
  )
    throw new Error("Invalid local policy.");
  const recipients = [policy.router, policy.recovery];
  if (policy.operator) recipients.push(policy.operator);
  const files = {};
  for (const name of policy.files) {
    let path = destination(name);
    if (!path) throw new Error("Unknown destination.");
    if (name === "environment" && !fs.existsSync(path)) path = "/eliware/" + host + "/.env";
    if (!checkPath(fs, path)) throw new Error("Missing source.");
    files[name] = fs.readFileSync(path, "utf8");
  }
  const source = run(
    "/usr/local/bin/sops",
    [
      "encrypt",
      "--filename-override",
      "router.bin",
      "--age",
      recipients.join(","),
      "--input-type",
      "binary",
      "--output-type",
      "json",
    ],
    {
      cwd: "/",
      env: { PATH: "/usr/bin:/bin", SOPS_DISABLE_VERSION_CHECK: "1" },
      input: JSON.stringify({ host, generation, files }),
      encoding: "utf8",
      timeout: 30000,
      maxBuffer: 1048576,
      stdio: ["pipe", "pipe", "pipe"],
    },
  );
  if (JSON.stringify(envelope(source)) !== JSON.stringify(recipients.sort()))
    throw new Error("Unexpected recipients.");
  replace(fs, "/etc/eliware/core/router.sops.json", source);
}
