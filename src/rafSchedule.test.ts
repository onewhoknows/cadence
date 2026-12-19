// cadence/src/rafSchedule.test.ts

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { rafSchedule } from './rafSchedule'

describe('rafSchedule', () => {
  let rafCallbacks: FrameRequestCallback[]
  let cancelSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    rafCallbacks = []
    vi.spyOn(globalThis, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb)
      return rafCallbacks.length
    })
    cancelSpy = vi.spyOn(globalThis, 'cancelAnimationFrame').mockImplementation(() => { })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  /** Fire every queued rAF callback (mirrors the browser invoking them at frame boundary). */
  function fireFrame(): void {
    const cbs = rafCallbacks.splice(0)
    for (const cb of cbs) cb(0)
  }

  it('does not call fn immediately', () => {
    const fn = vi.fn()
    const throttled = rafSchedule(fn)

    throttled()

    expect(fn).not.toHaveBeenCalled()
    expect(rafCallbacks).toHaveLength(1)
  })

  it('calls fn when the frame fires', () => {
    const fn = vi.fn()
    const throttled = rafSchedule(fn)

    throttled()
    fireFrame()

    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('passes args through to fn', () => {
    const fn = vi.fn()
    const throttled = rafSchedule(fn)

    throttled('a', 'b')
    fireFrame()

    expect(fn).toHaveBeenCalledWith('a', 'b')
  })

  it('coalesces multiple calls within one frame (uses the last args)', () => {
    const fn = vi.fn()
    const throttled = rafSchedule(fn)

    throttled('first')
    throttled('second')
    throttled('third')

    // Only one rAF should have been scheduled
    expect(rafCallbacks).toHaveLength(1)

    fireFrame()

    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith('third')
  })

  it('schedules a new frame for calls after the previous frame fired', () => {
    const fn = vi.fn()
    const throttled = rafSchedule(fn)

    throttled('a')
    fireFrame()
    throttled('b')
    fireFrame()

    expect(fn).toHaveBeenCalledTimes(2)
    expect(fn).toHaveBeenNthCalledWith(1, 'a')
    expect(fn).toHaveBeenNthCalledWith(2, 'b')
  })

  describe('cancel()', () => {
    it('calls cancelAnimationFrame with the pending frame id', () => {
      const fn = vi.fn()
      const throttled = rafSchedule(fn)

      throttled()
      throttled.cancel()

      expect(cancelSpy).toHaveBeenCalledWith(1)
    })

    it('does not call cancelAnimationFrame when nothing is pending', () => {
      const fn = vi.fn()
      const throttled = rafSchedule(fn)

      throttled.cancel()

      expect(cancelSpy).not.toHaveBeenCalled()
    })

    it('is a no-op when nothing is pending', () => {
      const fn = vi.fn()
      const throttled = rafSchedule(fn)

      expect(() => throttled.cancel()).not.toThrow()
    })

    it('prevents fn from firing even if the cancelled callback runs', () => {
      const fn = vi.fn()
      const throttled = rafSchedule(fn)

      throttled()
      throttled.cancel()

      // Our cancelAnimationFrame mock is a no-op, so the queued callback still runs
      // when we fire the frame. The internal `if (lastArgs)` guard must prevent fn
      // from being called.
      fireFrame()

      expect(fn).not.toHaveBeenCalled()
    })

    it('allows re-scheduling after cancel', () => {
      const fn = vi.fn()
      const throttled = rafSchedule(fn)

      throttled('a')
      throttled.cancel()
      throttled('b')
      fireFrame()

      expect(fn).toHaveBeenCalledTimes(1)
      expect(fn).toHaveBeenCalledWith('b')
    })
  })
})
