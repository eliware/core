import { expect, test } from "@jest/globals";
import normalizeRepositoryPaths from "../../../src/pair/normalizers/repository-path.mjs";

test("normalizes repository-specific Eliware paths", () => {
  expect(normalizeRepositoryPaths("/eliware/core1/etc/config", "core1")).toBe(
    "/eliware/\0R/etc/config",
  );
  expect(normalizeRepositoryPaths("/eliware/core2/etc/config", "core2")).toBe(
    "/eliware/\0R/etc/config",
  );
});

test("preserves unrelated paths and the repository root", () => {
  expect(normalizeRepositoryPaths("/eliware/core")).toBe("/eliware/core");
  expect(normalizeRepositoryPaths("/eliware/other/etc/config", "core1")).toBe(
    "/eliware/other/etc/config",
  );
  expect(normalizeRepositoryPaths("\0R", "core1")).toBe("\0\0R");
});
