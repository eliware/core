import { expect, test, jest } from "@jest/globals";
import credential from "../../src/access/credential.mjs";
import fixture from "../../test-fixtures/access.mjs";
import { createHash } from "node:crypto";

test.each([true, false])(
  "stores a token outside the checkout with Windows set to %s",
  (windows) => {
    const { target } = fixture();
    let saved;
    let encoded;
    const run = jest.fn((cmd, args, { input }) => {
      if (input === "protected") return encoded;
      encoded = input;
      return "protected";
    });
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
    const options = { io, run, windows, home: "/fixture/test" };
    const digest = credential("/router", target, { ...options, enroll: true });
    const token = credential("/router", target, options);
    expect(createHash("sha256").update(token).digest("hex")).toBe(digest);
    if (windows) expect(saved).toBe("protected");
    expect(() =>
      credential("/router", { ...target, origin: "https://evil.example" }, options),
    ).toThrow("Untrusted");
    expect(() => credential("/fixture", target, options)).toThrow("path");
    stat.nlink = 2;
    expect(() => credential("/router", target, options)).toThrow("permissions");
    stat.mode = 0o644;
    expect(() => credential("/router", target, { ...options, windows: false })).toThrow(
      "directory",
    );
  },
);
test("rejects an absent or unsafe store", () => {
  expect(() => credential("/", fixture().target)).toThrow();
});
