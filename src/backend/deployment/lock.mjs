import { createHash } from "node:crypto";
import * as defaultFileSystem from "node:fs";
import { join, resolve } from "node:path";
import prepareLockDirectory from "./lock/directory.mjs";
import createDeploymentLockFile from "./lock/acquire.mjs";
import createLockRelease from "./lock/cleanup.mjs";

export default function acquireDeploymentLock(repositoryPath, options = {}) {
  const fileSystem = options.fileSystem ?? defaultFileSystem;
  const directory = prepareLockDirectory({ ...options, fileSystem });
  const processId = options.processId ?? process.pid;
  const key = createHash("sha256").update(resolve(repositoryPath)).digest("hex");
  const lockPath = join(directory, `eliware-deployment-${key}.lock`);
  const recoveryPath = `${lockPath}.recovery`;
  const descriptor = createDeploymentLockFile(
    lockPath,
    recoveryPath,
    fileSystem,
    options.isProcessAlive,
    processId,
  );
  return createLockRelease(lockPath, descriptor, fileSystem);
}
