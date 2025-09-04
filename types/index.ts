// Audio file and track types
export interface AudioFile {
  id: string
  name: string
  file: File
  duration: number
  size: number
  type: string
  url: string
  waveform?: number[]
}

export interface AudioTrack {
  id: string
  name: string
  type: TrackType
  audioBuffer: AudioBuffer
  url: string
  volume: number
  isMuted: boolean
  isPlaying: boolean
  duration: number
}

export type TrackType = 'vocals' | 'drums' | 'bass' | 'piano' | 'guitar' | 'other' | 'original'

// Processing states and settings
export interface ProcessingState {
  isProcessing: boolean
  progress: number
  stage: ProcessingStage
  error?: string
  estimatedTimeRemaining?: number
}

export type ProcessingStage = 
  | 'idle'
  | 'loading'
  | 'analyzing'
  | 'separating'
  | 'generating'
  | 'complete'
  | 'error'

export interface SeparationSettings {
  method: SeparationMethod
  outputFormat: OutputFormat
  quality: AudioQuality
  stems: TrackType[]
  enableNormalization: boolean
  enableNoiseReduction: boolean
}

export type SeparationMethod = 'basic' | 'ai-enhanced' | 'spectral'
export type OutputFormat = 'wav' | 'mp3' | 'flac'
export type AudioQuality = 'low' | 'medium' | 'high' | 'studio'

// Processing results
export interface SeparationResult {
  id: string
  originalFile: AudioFile
  tracks: AudioTrack[]
  settings: SeparationSettings
  processingTime: number
  timestamp: Date
  downloadUrls: Record<TrackType, string>
}

// UI and component types
export interface WaveformConfig {
  container: HTMLElement
  height: number
  waveColor: string
  progressColor: string
  cursorColor: string
  responsive: boolean
  normalize: boolean
  backend: 'WebAudio' | 'MediaElement'
}

export interface PlayerControls {
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
  playbackRate: number
  loop: boolean
}

// Store types
export interface AudioStore {
  currentFile: AudioFile | null
  tracks: AudioTrack[]
  processingState: ProcessingState
  separationSettings: SeparationSettings
  results: SeparationResult[]
  playerControls: PlayerControls
}

// Utility types
export interface DownloadProgress {
  loaded: number
  total: number
  percentage: number
}

export interface ExportOptions {
  format: OutputFormat
  quality: AudioQuality
  includeMetadata: boolean
  normalizeVolume: boolean
}

// Error types
export interface AudioError {
  code: AudioErrorCode
  message: string
  details?: string
  timestamp: Date
}

export type AudioErrorCode = 
  | 'UNSUPPORTED_FORMAT'
  | 'FILE_TOO_LARGE'
  | 'PROCESSING_FAILED'
  | 'NETWORK_ERROR'
  | 'PERMISSION_DENIED'
  | 'UNKNOWN_ERROR'

// API response types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface UploadResponse {
  fileId: string
  url: string
  metadata: {
    duration: number
    sampleRate: number
    channels: number
    bitRate: number
  }
}

// Theme and UI preferences
export interface ThemeConfig {
  mode: 'light' | 'dark' | 'auto'
  primaryColor: string
  accentColor: string
  borderRadius: string
}

export interface UIPreferences {
  theme: ThemeConfig
  showAdvancedOptions: boolean
  autoPlayResults: boolean
  defaultQuality: AudioQuality
  preferredFormat: OutputFormat
}
