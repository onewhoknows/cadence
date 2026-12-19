// cadence/src/rafSchedule.ts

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
export function rafSchedule<T extends (...args: any[]) => void>(fn: T) {
  let frameId: number | undefined
  let lastArgs: Parameters<T> | undefined

  const throttled = (...args: Parameters<T>) => {
    lastArgs = args

    if (frameId === undefined) {
      frameId = requestAnimationFrame(() => {
        frameId = undefined

        if (lastArgs) {
          fn(...lastArgs)
          lastArgs = undefined
        }
      })
    }
  }

  throttled.cancel = () => {
    if (frameId !== undefined) {
      cancelAnimationFrame(frameId)
      frameId = undefined
    }

    lastArgs = undefined
  }

  return throttled
}
