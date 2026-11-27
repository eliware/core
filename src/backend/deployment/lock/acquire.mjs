import recoverStaleLock from "../stale-lock.mjs";

export default function createDeploymentLockFile(
  lockPath,
  recoveryPath,
  fileSystem,
  isProcessAlive,
  processId,
) {
  let descriptor;
  try {
    descriptor = fileSystem.openSync(lockPath, "wx", 0o600);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    recoverStaleLock(lockPath, recoveryPath, fileSystem, isProcessAlive);
    try {
      descriptor = fileSystem.openSync(lockPath, "wx", 0o600);
    } catch (error) {
      if (error.code === "EEXIST") throw new Error("Another deployment process is active.");
      throw error;
    }
  }
  try {
    fileSystem.writeFileSync(descriptor, String(processId));
  } catch (error) {
    try {
      fileSystem.closeSync(descriptor);
    } catch {}
    try {
      fileSystem.unlinkSync(lockPath);
    } catch {}
    throw error;
  }
  return descriptor;
}
