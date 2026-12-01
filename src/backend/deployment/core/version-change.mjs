export default async function hasCoreVersionChanged(previousVersion, readVersion, repositoryPath) {
  const installedVersion = await readVersion(repositoryPath);
  return Boolean(previousVersion && installedVersion && previousVersion !== installedVersion);
}
