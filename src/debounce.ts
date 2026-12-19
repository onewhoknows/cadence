// cadence/src/debounce.ts

/**
 * **`debounce()`** fires after someone stops doing something (e.g., done typing or dragging) and **`rafSchedule()`** fires on the next animation frame and coalesces bursts (e.g., bound to scroll and/or drag event)
 * @param fn The function to debounce
 * @param delay How many milliseconds after someone stops doing x do we want the debounce function to run
 * @returns A function to pass to listeners
 * @example
  ```
  const onSearch = debounce((value: string) => {
    console.log('searching for:', value)
  }, 300)

  input.addEventListener('input', (e) => {
    onSearch(input.value)
  })

  // onSearch.cancel()
  ```
 */
export function debounce<T extends (...args: any[]) => void>(fn: T, delay: number) {
  let timeoutId: number | undefined

  const debounced = (...args: Parameters<T>) => {
    if (timeoutId !== undefined) {
      window.clearTimeout(timeoutId)
    }

    timeoutId = window.setTimeout(() => {
      timeoutId = undefined
      fn(...args)
    }, delay)
  }

  debounced.cancel = () => {
    if (timeoutId !== undefined) {
      window.clearTimeout(timeoutId)
      timeoutId = undefined
    }
  }

  return debounced
}
