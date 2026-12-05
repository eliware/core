export default function assertAssetFileIdentity(openedFile, currentPath) {
  if (openedFile.dev !== currentPath.dev || openedFile.ino !== currentPath.ino)
    throw new Error("asset changed while it was being read");
}
