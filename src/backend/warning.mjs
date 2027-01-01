export default function createWarning(write, now = Date.now) {
  let last;
  let next = 0;
  return function warn(message) {
    const time = now();
    if (message === last && time < next) return;
    last = message;
    next = time + 300_000;
    write(message);
  };
}
