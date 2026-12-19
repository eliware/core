import { randomUUID } from "node:crypto";
import { expect, jest, test } from "@jest/globals";
import readPeerToken from "../../../../src/backend/peer/access/read-peer-token.mjs";

const revision = "a".repeat(40);
const token = "b".repeat(32);
const directory = { isDirectory: () => true, uid: 0, mode: 0o700 };
const file = { isFile: () => true, uid: 0, mode: 0o600 };

function setup(dir = directory, entry = file, record = { revision, token }) {
  return {
    path: "/private/token.json",
    uid: 0,
    fs: {
      lstatSync: jest.fn().mockReturnValueOnce(dir).mockReturnValueOnce(entry),
      readFileSync: () => JSON.stringify(record),
    },
  };
}

test("reads a private root-owned token", () => {
  expect(readPeerToken(setup())).toEqual({ revision, token });
});

test("rejects unsafe paths and invalid records", () => {
  for (const options of [
    setup({ ...directory, isDirectory: () => false }),
    setup({ ...directory, uid: 1 }),
    setup({ ...directory, mode: 0o755 }),
    setup(directory, { ...file, isFile: () => false }),
    setup(directory, { ...file, uid: 1 }),
    setup(directory, { ...file, mode: 0o644 }),
    { ...setup(), uid: 1 },
  ])
    expect(() => readPeerToken(options)).toThrow("private root-owned");
  expect(() => readPeerToken(setup(directory, file, { revision: "bad", token }))).toThrow(
    "revision",
  );
  expect(() => readPeerToken(setup(directory, file, { revision, token: "bad" }))).toThrow("token");
});

test("rejects malformed records and supports the default location", () => {
  const invalid = setup();
  invalid.fs.readFileSync = () => "{";
  expect(() => readPeerToken(invalid)).toThrow("Invalid Core peer token record");
  const defaults = setup();
  delete defaults.path;
  expect(readPeerToken(defaults)).toEqual({ revision, token });
  expect(defaults.fs.lstatSync).toHaveBeenCalledWith("/etc/eliware/core/peer-token.json");
  const missing = "/core-fixture-missing-" + randomUUID();
  expect(() => readPeerToken({ path: missing, uid: 0 })).toThrow();
});
test("uses the current process identity by default", () => {
  const options = setup();
  delete options.uid;
  if (process.getuid?.() === 0) expect(readPeerToken(options)).toEqual({ revision, token });
  else expect(() => readPeerToken(options)).toThrow("private root-owned");
});

test("rejects missing revisions and unavailable process identities", () => {
  expect(() => readPeerToken(setup(directory, file, {}))).toThrow("revision");
  const descriptor = Object.getOwnPropertyDescriptor(process, "getuid");
  try {
    Object.defineProperty(process, "getuid", { configurable: true, value: undefined });
    const options = setup();
    delete options.uid;
    expect(() => readPeerToken(options)).toThrow("private root-owned");
  } finally {
    if (descriptor) Object.defineProperty(process, "getuid", descriptor);
    else delete process.getuid;
  }
});
