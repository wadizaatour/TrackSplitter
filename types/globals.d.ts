// Extend global types for audio processing
declare global {
  interface Window {
    webkitAudioContext: typeof AudioContext
  }
}

// WaveSurfer.js types extension
declare module 'wavesurfer.js' {
  export interface WaveSurferOptions {
    container: HTMLElement | string
    height?: number
    waveColor?: string
    progressColor?: string
    cursorColor?: string
    cursorWidth?: number
    barWidth?: number
    barRadius?: number
    responsive?: boolean
    normalize?: boolean
    backend?: 'WebAudio' | 'MediaElement'
    mediaControls?: boolean
    interact?: boolean
    dragToSeek?: boolean
    hideScrollbar?: boolean
    audioRate?: number
    autoCenter?: boolean
    sampleRate?: number
  }

  export default class WaveSurfer {
    static create(options: WaveSurferOptions): WaveSurfer
    load(url: string): Promise<void>
    loadBlob(blob: Blob): Promise<void>
    play(): Promise<void>
    pause(): void
    stop(): void
    seekTo(progress: number): void
    setVolume(volume: number): void
    getVolume(): number
    getCurrentTime(): number
    getDuration(): number
    isPlaying(): boolean
    destroy(): void
    on(event: string, callback: Function): void
    off(event: string, callback?: Function): void
    exportImage(): string
    getDecodedData(): AudioBuffer | null
  }
}

export {}
