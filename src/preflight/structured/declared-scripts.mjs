import resolveLocalScriptPath from "./local-script-path.mjs";

export default function validateDeclaredScripts(file, text, files) {
  const paths = [...text.matchAll(/\bvrrp_script\s+\S+\s*\{([^{}]*?)\}/gu)]
    .map(([, body]) => body.match(/\bscript\s+([^\s{}]+)/u)?.[1])
    .filter(Boolean);
  const errors = [];
  for (const path of paths) {
    const local = resolveLocalScriptPath(path.replace(/^['"]|['"]$/gu, ""));
    if (local && !files.includes(local))
      errors.push(`FAIL ${file}: referenced ${local} script is missing.`);
  }
  return errors;
}
