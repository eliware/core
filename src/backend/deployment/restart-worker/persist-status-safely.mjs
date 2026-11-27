export default async function persistStatusSafely(saveStatus, status) {
  try {
    await saveStatus(status);
  } catch (error) {
    console.error("Core could not save the final deployment status.", error);
  }
}
