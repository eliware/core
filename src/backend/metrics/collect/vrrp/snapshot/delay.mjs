export default async function waitForVrrpSnapshot(
  delayMs,
  wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds)),
) {
  await wait(delayMs);
}
