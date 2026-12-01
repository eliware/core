import { expect, test } from "@jest/globals";
import classifyHostPolicy from "../../../../src/backend/config/public/host-classifier.mjs";

test.each([
  ["8.8.8.8", true],
  ["10.0.0.1", false],
  ["router.example.com", true],
  ["router.local", false],
])("classifies public host policy for %s", (host, expected) => {
  expect(classifyHostPolicy(host)).toBe(expected);
});
