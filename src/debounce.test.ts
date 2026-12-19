// cadence/src/debounce.test.ts

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { debounce } from './debounce'

describe('debounce', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('does not call fn immediately', () => {
    const fn = vi.fn()
    const debounced = debounce(fn, 100)

    debounced()

    expect(fn).not.toHaveBeenCalled()
  })

  it('calls fn after the delay', () => {
    const fn = vi.fn()
    const debounced = debounce(fn, 100)

    debounced()
    vi.advanceTimersByTime(100)

    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('does not call fn before the delay elapses', () => {
    const fn = vi.fn()
    const debounced = debounce(fn, 100)

    debounced()
    vi.advanceTimersByTime(99)

    expect(fn).not.toHaveBeenCalled()
  })

  it('passes args through to fn', () => {
    const fn = vi.fn()
    const debounced = debounce(fn, 100)

    debounced('a', 'b')
    vi.advanceTimersByTime(100)

    expect(fn).toHaveBeenCalledWith('a', 'b')
  })

  it('resets the timer on each call, using only the last args', () => {
    const fn = vi.fn()
    const debounced = debounce(fn, 100)

    debounced('first')
    vi.advanceTimersByTime(50)
    debounced('second')
    vi.advanceTimersByTime(50)

    // Only 50ms since the last call — should not have fired yet
    expect(fn).not.toHaveBeenCalled()

    vi.advanceTimersByTime(50)

    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith('second')
  })

  it('fires repeatedly across separate debounce windows', () => {
    const fn = vi.fn()
    const debounced = debounce(fn, 100)

    debounced('a')
    vi.advanceTimersByTime(100)
    debounced('b')
    vi.advanceTimersByTime(100)

    expect(fn).toHaveBeenCalledTimes(2)
    expect(fn).toHaveBeenNthCalledWith(1, 'a')
    expect(fn).toHaveBeenNthCalledWith(2, 'b')
  })

  describe('cancel()', () => {
    it('prevents the pending invocation', () => {
      const fn = vi.fn()
      const debounced = debounce(fn, 100)

      debounced()
      debounced.cancel()
      vi.advanceTimersByTime(100)

      expect(fn).not.toHaveBeenCalled()
    })

    it('is a no-op when nothing is pending', () => {
      const fn = vi.fn()
      const debounced = debounce(fn, 100)

      expect(() => debounced.cancel()).not.toThrow()
    })

    it('is a no-op after a firing (timer already cleared itself)', () => {
      const fn = vi.fn()
      const debounced = debounce(fn, 100)

      debounced()
      vi.advanceTimersByTime(100)
      expect(() => debounced.cancel()).not.toThrow()
      expect(fn).toHaveBeenCalledTimes(1)
    })

    it('allows a fresh invocation after cancel', () => {
      const fn = vi.fn()
      const debounced = debounce(fn, 100)

      debounced('a')
      debounced.cancel()
      debounced('b')
      vi.advanceTimersByTime(100)

      expect(fn).toHaveBeenCalledTimes(1)
      expect(fn).toHaveBeenCalledWith('b')
    })
  })

  it('independent instances do not interfere', () => {
    const fn1 = vi.fn()
    const fn2 = vi.fn()
    const d1 = debounce(fn1, 100)
    const d2 = debounce(fn2, 200)

    d1('a')
    d2('b')
    vi.advanceTimersByTime(100)

    expect(fn1).toHaveBeenCalledTimes(1)
    expect(fn2).not.toHaveBeenCalled()

    vi.advanceTimersByTime(100)

    expect(fn2).toHaveBeenCalledTimes(1)
  })
})
