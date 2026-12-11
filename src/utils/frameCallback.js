// Keep the latest input when several pointer events arrive before the next paint.
export function frameCallback(callback) {
  let frame = 0;
  let latest;

  function schedule(...args) {
    latest = args;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const args = latest;
      latest = undefined;
      callback(...args);
    });
  }

  schedule.cancel = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    latest = undefined;
  };
  return schedule;
}
