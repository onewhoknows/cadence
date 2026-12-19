// src/debounce.ts
function debounce(fn, delay) {
  let timeoutId;
  const debounced = (...args) => {
    if (timeoutId !== void 0) {
      window.clearTimeout(timeoutId);
    }
    timeoutId = window.setTimeout(() => {
      timeoutId = void 0;
      fn(...args);
    }, delay);
  };
  debounced.cancel = () => {
    if (timeoutId !== void 0) {
      window.clearTimeout(timeoutId);
      timeoutId = void 0;
    }
  };
  return debounced;
}

// src/rafSchedule.ts
function rafSchedule(fn) {
  let frameId;
  let lastArgs;
  const throttled = (...args) => {
    lastArgs = args;
    if (frameId === void 0) {
      frameId = requestAnimationFrame(() => {
        frameId = void 0;
        if (lastArgs) {
          fn(...lastArgs);
          lastArgs = void 0;
        }
      });
    }
  };
  throttled.cancel = () => {
    if (frameId !== void 0) {
      cancelAnimationFrame(frameId);
      frameId = void 0;
    }
    lastArgs = void 0;
  };
  return throttled;
}
export {
  debounce,
  rafSchedule
};
