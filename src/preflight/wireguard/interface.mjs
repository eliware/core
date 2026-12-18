export default function validateInterface(values, fail) {
  if (!values.has("Address")) fail("Interface Address is required");
  const port = Number(values.get("ListenPort"));
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    fail("Interface ListenPort must be between 1 and 65535");
}
