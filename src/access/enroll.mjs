import credential from "./credential.mjs";
import target from "./target.mjs";
export default function enroll(args, { cwd, write }, { inspect = target, save = credential } = {}) {
  if (args.length !== 2) {
    write(JSON.stringify({ ok: false, error: "arguments" }));
    return 2;
  }
  try {
    if (process.env.NODE_DEBUG) throw new Error("Disable debug output.");
    const { router, origin } = inspect(cwd);
    if (args[0] !== router || args[1] !== origin) throw new Error();
    const digest = save(cwd, { router, origin }, { enroll: true });
    write(JSON.stringify({ ok: true, router, origin, digest }));
    return 0;
  } catch {
    write(JSON.stringify({ ok: false, error: "enrollment" }));
    return 1;
  }
}
