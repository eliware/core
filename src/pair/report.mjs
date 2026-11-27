export default function formatPairReport({ errors, matchingPaths, variants, pairValid }) {
  if (!pairValid || errors.length > 0) {
    return {
      ok: false,
      lines: [
        `FAIL configuration comparison (${errors.length} issues)`,
        ...errors.map((error) => `FAIL ${error}`),
      ],
    };
  }

  return {
    ok: true,
    lines: [
      `PASS matching configuration inventory (${matchingPaths.length} files)`,
      "PASS reciprocal FRR, Kea, Keepalived, and conntrackd settings",
      `PASS expected HA differences (${variants.length} files)`,
      `HA-specific files (${variants.length}): ${variants.join(", ")}`,
    ],
  };
}
