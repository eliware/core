export default function checkRepositoryFormatting(root, { run }) {
  const result = run("npm", ["run", "format:check"], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 4 * 1024 * 1024,
  });
  return { ok: !result.error && result.status === 0 };
}
