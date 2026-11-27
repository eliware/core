export default function createNotificationStatusAdapter(status) {
  return {
    get: () => status,
    update: (patch) => Object.assign(status, patch),
  };
}
