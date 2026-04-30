import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, act } from '@testing-library/react'
import React from 'react'

import CameraPlayback from '../main'
import { CameraPreview } from '../components/CameraPreview'
import { CameraView } from '../components/CameraView'
import properties from '../properties'

function makeControls() {
  return {
    onPlay: vi.fn().mockReturnValue(() => {}),
    onPause: vi.fn().mockReturnValue(() => {}),
    onSeek: vi.fn().mockReturnValue(() => {}),
    onSync: vi.fn().mockReturnValue(() => {}),
  }
}

function makeContext(filePath = '/test/session.mp4') {
  return { filePath, captureStartTimestamp: 0, fileCaptureStartTimestamp: 0, pauseIntervals: [] as [number, number][] }
}

describe('CameraPlayback', () => {
  let plugin: CameraPlayback

  beforeEach(() => {
    plugin = new CameraPlayback()
  })

  it('instance', () => {
    expect(plugin).toBeDefined()
  })

  it('extensions mp4 avi webm', () => {
    const exts = plugin.validExtensions()
    expect(exts).toContain('mp4')
    expect(exts).toContain('avi')
    expect(exts).toContain('mov')
    expect(exts).toContain('mkv')
    expect(exts).toContain('webm')
    expect(exts).toContain('m4v')
  })

  it('descriptor null', () => {
    expect(plugin.validateCaptureDescriptor(null)).toBe(true)
  })

  it('descriptor camera', () => {
    expect(plugin.validateCaptureDescriptor({ creators: ['camera'] })).toBe(true)
  })

  it('descriptor webcam', () => {
    expect(plugin.validateCaptureDescriptor({ creators: ['webcam'] })).toBe(true)
  })

  it('descriptor WebcamRecorder', () => {
    expect(plugin.validateCaptureDescriptor({ creators: ['WebcamRecorder'] })).toBe(true)
  })

  it('descriptor webcamcaptureplugin', () => {
    expect(plugin.validateCaptureDescriptor({ creators: ['webcamcaptureplugin'] })).toBe(true)
  })

  it('descriptor interaction-lab', () => {
    expect(plugin.validateCaptureDescriptor({ creators: ['interaction-lab.webcam-recorder'] })).toBe(true)
  })

  it('descriptor unrelated false', () => {
    expect(plugin.validateCaptureDescriptor({ creators: ['audio_recorder'] })).toBe(false)
  })

  it('descriptor empty false', () => {
    expect(plugin.validateCaptureDescriptor({ creators: [] })).toBe(false)
  })

  it('descriptor no creators false', () => {
    expect(plugin.validateCaptureDescriptor({ type: 'video' })).toBe(false)
  })

  it('getView', () => {
    const el = plugin.getView({ controls: makeControls(), context: makeContext(), settings: {} })
    expect(el).not.toBeNull()
  })

  it('getPreview', () => {
    const el = plugin.getPreview()
    expect(el).not.toBeNull()
  })
})

describe('properties', () => {
  it('defined', () => {
    expect(properties).toBeDefined()
    expect(typeof properties).toBe('object')
  })
})

describe('CameraPreview', () => {
  it('renders', () => {
    render(<CameraPreview />)
  })

  it('container', () => {
    const { container } = render(<CameraPreview />)
    expect(container.firstChild).not.toBeNull()
  })

  it('div', () => {
    const { container } = render(<CameraPreview />)
    expect(container.querySelector('div')).not.toBeNull()
  })
})

describe('CameraView', () => {
  function renderView(filePath = '/test/session.mp4') {
    const controls = makeControls()
    const context = makeContext(filePath)
    return {
      ...render(<CameraView controls={controls} context={context} settings={{}} />),
      controls,
    }
  }

  it('renders', () => {
    renderView()
  })

  it('video element', () => {
    const { container } = renderView()
    expect(container.querySelector('video')).not.toBeNull()
  })

  it('paused initially', () => {
    const { container } = renderView()
    expect(container.textContent?.toLowerCase()).toContain('paus')
  })

  it('time 0', () => {
    const { container } = renderView()
    expect(container.textContent).toContain('0.0s')
  })

  it('filename', () => {
    const { container } = renderView('/recordings/interview.mp4')
    expect(container.textContent).toContain('interview')
  })

  it('play handler', () => {
    const { controls } = renderView()
    expect(controls.onPlay).toHaveBeenCalled()
  })

  it('pause handler', () => {
    const { controls } = renderView()
    expect(controls.onPause).toHaveBeenCalled()
  })

  it('seek handler', () => {
    const { controls } = renderView()
    expect(controls.onSeek).toHaveBeenCalled()
  })

  it('sync handler', () => {
    const { controls } = renderView()
    expect(controls.onSync).toHaveBeenCalled()
  })

  it('cleanup unmount', () => {
    const unsubPlay = vi.fn()
    const unsubPause = vi.fn()
    const unsubSeek = vi.fn()
    const unsubSync = vi.fn()
    const controls = {
      onPlay: vi.fn().mockReturnValue(unsubPlay),
      onPause: vi.fn().mockReturnValue(unsubPause),
      onSeek: vi.fn().mockReturnValue(unsubSeek),
      onSync: vi.fn().mockReturnValue(unsubSync),
    }
    const { unmount } = render(
      <CameraView controls={controls} context={makeContext()} settings={{}} />
    )
    unmount()
    expect(unsubPlay).toHaveBeenCalled()
    expect(unsubPause).toHaveBeenCalled()
    expect(unsubSeek).toHaveBeenCalled()
    expect(unsubSync).toHaveBeenCalled()
  })

  it('time on play', () => {
    const controls = makeControls()
    let playCallback: (from: number) => void = () => {}
    controls.onPlay.mockImplementation((cb: (from: number) => void) => {
      playCallback = cb
      return () => {}
    })
    const { container } = render(
      <CameraView controls={controls} context={makeContext()} settings={{}} />
    )
    act(() => { playCallback(3000) })
    expect(container.textContent).toContain('3')
  })

  it('playing status', () => {
    const controls = makeControls()
    let playCallback: (from: number) => void = () => {}
    controls.onPlay.mockImplementation((cb: (from: number) => void) => {
      playCallback = cb
      return () => {}
    })
    const { container } = render(
      <CameraView controls={controls} context={makeContext()} settings={{}} />
    )
    act(() => { playCallback(0) })
    expect(container.textContent?.toLowerCase()).toContain('play')
  })

  it('paused status', () => {
    const controls = makeControls()
    let playCallback: (from: number) => void = () => {}
    let pauseCallback: () => void = () => {}
    controls.onPlay.mockImplementation((cb: (from: number) => void) => { playCallback = cb; return () => {} })
    controls.onPause.mockImplementation((cb: () => void) => { pauseCallback = cb; return () => {} })
    const { container } = render(
      <CameraView controls={controls} context={makeContext()} settings={{}} />
    )
    act(() => { playCallback(0) })
    act(() => { pauseCallback() })
    expect(container.textContent?.toLowerCase()).toContain('paus')
  })

  it('time on seek', () => {
    const controls = makeControls()
    let seekCallback: (to: number) => void = () => {}
    controls.onSeek.mockImplementation((cb: (to: number) => void) => { seekCallback = cb; return () => {} })
    const { container } = render(
      <CameraView controls={controls} context={makeContext()} settings={{}} />
    )
    act(() => { seekCallback(7000) })
    expect(container.textContent).toContain('7')
  })

  it('Camera Playback label', () => {
    const { container } = renderView()
    expect(container.textContent).toContain('Camera Playback')
  })
})
