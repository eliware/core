export default function extractBackendReference(value) {
  return value.match(/^(?:default_backend|use_backend)\s+(\S+)/u)?.[1] ?? null;
}
