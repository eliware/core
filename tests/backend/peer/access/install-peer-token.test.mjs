import { expect, jest, test } from "@jest/globals";
import installPeerToken from "../../../../src/backend/peer/access/install-peer-token.mjs";

const revision = "a".repeat(40);
const previous = "b".repeat(40);
const token = "c".repeat(32);
const missing = Object.assign(new Error("missing"), { code: "ENOENT" });

function setup(record) {
  const directory = { uid: 0, mode: 0o700, isDirectory: () => true };
  const file = { uid: 0, mode: 0o600, isFile: () => true };
  const fs = {
    lstatSync: jest.fn((path) => {
      if (path === "/private/token") {
        if (!record) throw missing;
        return file;
      }
      return path === "/private/identity" ? file : directory;
    }),
    readFileSync: () => JSON.stringify(record),
    openSync: jest.fn(() => 7),
    writeFileSync: jest.fn(),
    fsyncSync: jest.fn(),
    closeSync: jest.fn(),
    renameSync: jest.fn(),
    unlinkSync: jest.fn(),
  };
  const run = jest.fn((command, args) => {
    if (command === "sops") return { status: 0, stdout: JSON.stringify({ peerToken: token }) };
    if (args.includes("rev-parse")) return { status: 0, stdout: revision };
    if (args.includes("merge-base")) return { status: 0, stdout: "" };
    return {
      status: 0,
      stdout: JSON.stringify({ peerToken: "ENC[AES256_GCM,example]", sops: { age: [{}] } }),
    };
  });
  return {
    options: {
      repository: "/repo",
      revision,
      identity: "/private/identity",
      destination: "/private/token",
      sops: "sops",
      fs,
      run,
      uid: 0,
    },
    fs,
    run,
    directory,
    file,
  };
}

test("installs a trusted encrypted token atomically and retains no temporary file", () => {
  const { options, fs, run } = setup();
  expect(installPeerToken(options)).toBe("installed");
  expect(fs.openSync).toHaveBeenCalledWith(expect.any(String), "wx", 0o600);
  expect(fs.writeFileSync).toHaveBeenCalledWith(7, JSON.stringify({ revision, token }));
  expect(fs.fsyncSync).toHaveBeenCalledWith(7);
  expect(fs.renameSync).toHaveBeenCalledWith(expect.any(String), "/private/token");
  const decrypt = run.mock.calls.find(([command]) => command === "sops");
  expect(decrypt[2].env.SOPS_AGE_KEY_FILE).toBe("/private/identity");
  expect(decrypt[2].input).toContain("ENC[AES256_GCM,");
});

test("keeps an unchanged token and rejects rollback or untrusted revisions", () => {
  const same = setup({ revision, token });
  expect(installPeerToken(same.options)).toBe("unchanged");
  expect(same.fs.openSync).not.toHaveBeenCalled();
  const old = setup({ revision: previous, token });
  old.run.mockImplementation((_command, args) =>
    args.includes("rev-parse") ? { status: 0, stdout: revision } : { status: 1 },
  );
  expect(() => installPeerToken(old.options)).toThrow("command failed");
  const mismatch = setup();
  mismatch.run.mockReturnValue({ status: 0, stdout: previous });
  expect(() => installPeerToken(mismatch.options)).toThrow("trusted commit");
  expect(() => installPeerToken({ ...mismatch.options, uid: 1 })).toThrow("root caller");
  expect(() => installPeerToken({ ...mismatch.options, revision: "HEAD" })).toThrow(
    "trusted commit",
  );
  expect(() => installPeerToken({})).toThrow("trusted commit");
});

test("rejects unsafe files, plaintext and command errors", () => {
  const unsafe = setup();
  unsafe.fs.lstatSync.mockReturnValue({ ...unsafe.file, mode: 0o644 });
  expect(() => installPeerToken(unsafe.options)).toThrow("private and root-owned");
  unsafe.fs.lstatSync.mockReturnValue({ ...unsafe.file, isFile: () => false });
  expect(() => installPeerToken(unsafe.options)).toThrow("private and root-owned");
  unsafe.fs.lstatSync
    .mockReturnValueOnce(unsafe.file)
    .mockReturnValue({ ...unsafe.directory, isDirectory: () => false });
  expect(() => installPeerToken(unsafe.options)).toThrow("private and root-owned");
  const plain = setup();
  plain.run.mockImplementation((_command, args) => ({
    status: 0,
    stdout: args.includes("rev-parse") ? revision : JSON.stringify({ peerToken: token }),
  }));
  expect(() => installPeerToken(plain.options)).toThrow("age-encrypted");
  plain.run.mockReturnValue({ error: new Error("failed") });
  expect(() => installPeerToken(plain.options)).toThrow("command failed");
});

test("cleans up after an interrupted write and propagates unexpected read errors", () => {
  const interrupted = setup();
  interrupted.fs.writeFileSync.mockImplementation(() => {
    throw new Error("write failed");
  });
  expect(() => installPeerToken(interrupted.options)).toThrow("write failed");
  expect(interrupted.fs.closeSync).toHaveBeenCalledWith(7);
  expect(interrupted.fs.unlinkSync).toHaveBeenCalled();
  const denied = setup();
  denied.fs.lstatSync.mockImplementation((path) => {
    if (path === "/private/identity") return denied.file;
    if (path === "/private") return denied.directory;
    throw new Error("access denied");
  });
  expect(() => installPeerToken(denied.options)).toThrow("access denied");
  const cleanup = setup();
  cleanup.fs.writeFileSync.mockImplementation(() => {
    throw new Error("write failed");
  });
  cleanup.fs.unlinkSync.mockImplementation(() => {
    throw new Error("cleanup denied");
  });
  expect(() => installPeerToken(cleanup.options)).toThrow("cleanup denied");
  const unavailable = setup();
  unavailable.fs.openSync.mockImplementation(() => {
    throw new Error("open denied");
  });
  expect(() => installPeerToken(unavailable.options)).toThrow("open denied");
  expect(unavailable.fs.unlinkSync).not.toHaveBeenCalled();
});

test("installs a descendant and rejects incomplete encrypted documents", () => {
  const descendant = setup({ revision: previous, token });
  expect(installPeerToken(descendant.options)).toBe("installed");
  expect(descendant.run.mock.calls.some(([, args]) => args.includes("merge-base"))).toBe(true);
  for (const document of [{}, { peerToken: "ENC[AES256_GCM,example]" }]) {
    const incomplete = setup();
    incomplete.run.mockImplementation((_command, args) => ({
      status: 0,
      stdout: args.includes("rev-parse") ? revision : JSON.stringify(document),
    }));
    expect(() => installPeerToken(incomplete.options)).toThrow("age-encrypted");
  }
  const defaults = setup();
  delete defaults.options.sops;
  defaults.run.mockImplementation((command, args) => {
    if (command === "/usr/local/bin/sops")
      return { status: 0, stdout: JSON.stringify({ peerToken: token }) };
    if (args.includes("rev-parse")) return { status: 0, stdout: revision };
    return {
      status: 0,
      stdout: JSON.stringify({ peerToken: "ENC[AES256_GCM,example]", sops: { age: [{}] } }),
    };
  });
  expect(installPeerToken(defaults.options)).toBe("installed");
  expect(() => installPeerToken({ revision: "bad" })).toThrow("trusted commit");
  expect(() => installPeerToken({ uid: 0 })).toThrow("trusted commit");
});

test("rejects callers without a root identity", () => {
  const descriptor = Object.getOwnPropertyDescriptor(process, "getuid");
  try {
    Object.defineProperty(process, "getuid", { configurable: true, value: undefined });
    const options = setup().options;
    delete options.uid;
    expect(() => installPeerToken(options)).toThrow("root caller");
  } finally {
    if (descriptor) Object.defineProperty(process, "getuid", descriptor);
    else delete process.getuid;
  }
});
