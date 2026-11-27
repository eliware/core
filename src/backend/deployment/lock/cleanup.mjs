export default function createLockRelease(lockPath, descriptor, fileSystem) {
  let descriptorClosed = false;
  let lockRemoved = false;
  return () => {
    if (lockRemoved) return;
    if (!descriptorClosed) {
      fileSystem.closeSync(descriptor);
      descriptorClosed = true;
    }
    fileSystem.unlinkSync(lockPath);
    lockRemoved = true;
  };
}
