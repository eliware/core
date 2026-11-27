import { timingSafeEqual } from "node:crypto";

export default function bearerMatches(candidate, token) {
  if (!token || typeof candidate !== "string") return false;
  const expected = Buffer.from(`Bearer ${token}`);
  const actual = Buffer.from(candidate);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
