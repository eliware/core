import resolveLocalScriptPath from "./local-script-path.mjs";

export default function validateNotificationScripts(file, body, files) {
  const paths = [...body.matchAll(/\bnotify(?:_master|_backup|_fault|_stop)?\s+([^\s{}]+)/gu)].map(
    ([, path]) => path,
  );
  const errors = [];
  for (const path of paths) {
    const local = resolveLocalScriptPath(path);
    if (local && !files.includes(local))
      errors.push(`FAIL ${file}: referenced ${local} script is missing.`);
  }
  return errors;
}
