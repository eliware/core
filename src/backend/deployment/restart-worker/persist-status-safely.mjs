async function saveStatusSafely(saveStatus, status) {
  try {
    await saveStatus(status);
  } catch (error) {
    console.error("Core could not save the final deployment status.", error);
  }
}

export default async function persistStatusSafely(saveStatus, status, notify) {
  await saveStatusSafely(saveStatus, status);
  if (!notify) return;
  await notify();
  await saveStatusSafely(saveStatus, status);
}
