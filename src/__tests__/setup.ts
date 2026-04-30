import { vi } from 'vitest'

global.requestAnimationFrame = vi.fn().mockReturnValue(1)
global.cancelAnimationFrame = vi.fn()

Object.defineProperty(global, 'performance', {
  value: { now: vi.fn().mockReturnValue(0) },
  writable: true,
})

HTMLVideoElement.prototype.play = vi.fn().mockResolvedValue(undefined)
HTMLVideoElement.prototype.pause = vi.fn()
