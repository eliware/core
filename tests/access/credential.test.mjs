import { expect, test, jest } from "@jest/globals";
import credential from "../../src/access/credential.mjs";
import fixture from "../../test-fixtures/access.mjs";
import { createHash } from "node:crypto";

test("stores the token in a private file outside the checkout", () => {
  const { target } = fixture();
  let saved;
  const stat = {
    isFile: () => true,
    isDirectory: () => true,
    nlink: 1,
    uid: process.getuid(),
    mode: 0o600,
  };
  const io = {
    mkdirSync: jest.fn(),
    realpathSync: (p) => p,
    lstatSync: () => stat,
    readFileSync: () => saved,
    writeFileSync: (path, contents, options) => {
      expect(options).toEqual({ flag: "wx", mode: 0o600 });
      saved = contents;
    },
  };
  const options = { io, home: "/fixture/test" };
  const digest = credential("/router", target, { ...options, enroll: true });
  const token = credential("/router", target, options);
  expect(createHash("sha256").update(token).digest("hex")).toBe(digest);

  expect(() =>
    credential("/router", { ...target, origin: "https://evil.example" }, options),
  ).toThrow("Untrusted");
  expect(() => credential("/fixture", target, options)).toThrow("path");
  stat.nlink = 2;
  expect(() => credential("/router", target, options)).toThrow("permissions");
  stat.mode = 0o644;
  expect(() => credential("/router", target, options)).toThrow("directory");
});
test("rejects an absent or unsafe store", () => {
  expect(() => credential("/", fixture().target)).toThrow();
});
