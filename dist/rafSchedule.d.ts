/**
 * **`debounce()`** fires after someone stops doing something (e.g., done typing or dragging) and **`rafSchedule()`** fires on the next animation frame and coalesces bursts (e.g., bound to scroll and/or drag event)
 * @param fn The function to throttle
 * @returns A function to pass to listeners
 * @example
  ```
  const repositionIfVisible = rafSchedule(() => {
    if (tooltipElement.classList.contains('visible')) {
      positionTooltip(aimElement, tooltipElement, position)
    }
  })

  window.addEventListener('scroll', repositionIfVisible, true) // true on scroll = capture phase, so it also fires for scrolls inside nested scrollable containers, resize doesn't need it
  window.addEventListener('resize', repositionIfVisible)
  ```
 */
export declare function rafSchedule<T extends (...args: any[]) => void>(fn: T): {
    (...args: Parameters<T>): void;
    cancel: () => void;
};
//# sourceMappingURL=rafSchedule.d.ts.map