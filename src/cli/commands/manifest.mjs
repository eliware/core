import audit from "../../backend/audit.mjs";
import router from "../../manifest/router.mjs";

export default async function manifestCommand(mode, { cwd, systemCommand, output }) {
  try {
    const result = await router(cwd, mode, systemCommand);
    output.value(JSON.stringify(result));
    audit("local", mode, "manifest", "passed");
    return 0;
  } catch {
    output.value("Router inspection failed. Check the manifest, catalog, files and host access.");
    audit("local", mode, "manifest", "failed");
    return 1;
  }
}
