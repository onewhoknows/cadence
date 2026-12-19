# @onewhoknows/cadence


![Coverage](vitest/badge.svg)


**`debounce()`** fires after someone stops doing something (e.g., done typing or dragging) and **`rafSchedule()`** fires on the next animation frame and coalesces bursts (e.g., bound to scroll and/or drag event)


## Which one should I use?
| Function | Signal |
|---|---|
| **`debounce()`** | Fires when the user **stops** (typing, expensive recompute, resize that ends with a computation) |
| **`rafSchedule()`** | Fires **continuously** on the next frame (scroll, drag, visual resize) |


## `debounce(fn, delay)`
Fires `fn` after `delay` milliseconds have passed without another call. Each call resets the timer.
```ts
import { debounce } from '@onewhoknows/cadence'

const onSearch = debounce((value: string) => {
  console.log('searching for:', value)
}, 300)

input.addEventListener('input', (e) => {
  onSearch(input.value)
})

// on unmount
onSearch.cancel()
```


## `rafSchedule(fn)`
Fires `fn` on the **next animation frame** — not immediately. Multiple calls within one frame coalesce into a single invocation

```ts
import { rafSchedule } from '@onewhoknows/cadence'

const repositionIfVisible = rafSchedule(() => {
  if (tooltipElement.classList.contains('visible')) {
    positionTooltip(aimElement, tooltipElement, position)
  }
})

window.addEventListener('scroll', repositionIfVisible, true) // For scroll specifically, use "capture: true" (the third "addEventListener" argument)
window.addEventListener('resize', repositionIfVisible)

// on unmount
repositionIfVisible.cancel()
```


## Args preservation

Both wrappers use **only the last call's args** — that's what makes coalescing work:

```ts
const log = debounce(console.log, 100)
log('first')
log('second')
log('third')
// after 100ms: console.log called once with 'third'
```

For `rafSchedule`, the same applies per frame:

```ts
const update = rafSchedule(render)
update({ x: 1 })
update({ x: 2 })
update({ x: 3 })
// on next frame: render called once with { x: 3 }
```


## Install
- npm: `npm install @onewhoknows/cadence`
- pnpm: `pnpm add @onewhoknows/cadence`
- yarn: `yarn add @onewhoknows/cadence`
- bun: `bun add @onewhoknows/cadence`
- deno: `deno add npm:@onewhoknows/cadence`


## License
- MIT
