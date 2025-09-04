import { beforeAll, vi } from 'vitest'

// Mock Web Audio API
beforeAll(() => {
  // Mock AudioContext
  global.AudioContext = vi.fn(() => ({
    createBuffer: vi.fn(),
    createBufferSource: vi.fn(),
    createGain: vi.fn(),
    decodeAudioData: vi.fn(),
    close: vi.fn(),
    resume: vi.fn(),
    state: 'running'
  }))

  // Mock webkitAudioContext for Safari
  global.webkitAudioContext = global.AudioContext

  // Mock File API
  global.File = class File {
    constructor(public bits: any[], public name: string, public options: any = {}) {
      this.size = bits.reduce((acc, bit) => acc + (bit.length || 0), 0)
      this.type = options.type || ''
    }
    size: number
    type: string
  }

  // Mock FileReader
  global.FileReader = class FileReader {
    result: any = null
    error: any = null
    readyState: number = 0
    onload: ((event: any) => void) | null = null
    onerror: ((event: any) => void) | null = null
    
    readAsArrayBuffer(file: any) {
      setTimeout(() => {
        this.result = new ArrayBuffer(1024)
        this.readyState = 2
        if (this.onload) {
          this.onload({ target: this })
        }
      }, 0)
    }
  }

  // Mock URL.createObjectURL
  global.URL.createObjectURL = vi.fn(() => 'blob:mock-url')
  global.URL.revokeObjectURL = vi.fn()

  // Mock localStorage
  const localStorageMock = {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn()
  }
  global.localStorage = localStorageMock

  // Mock console methods to reduce noise in tests
  vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
