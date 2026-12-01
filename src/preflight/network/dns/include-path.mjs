export default function isValidDnsIncludePath(filename) {
  return (
    typeof filename === "string" &&
    filename
      .split("/")
      .every((part) => part !== "." && part !== ".." && /^[A-Za-z0-9_][A-Za-z0-9_.-]*$/u.test(part))
  );
}
