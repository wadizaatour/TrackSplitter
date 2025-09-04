import { defineStore } from 'pinia'
import type { 
  AudioFile, 
  AudioTrack, 
  SeparationSettings, 
  ProcessingState, 
  SeparationResult,
  PlayerControls,
  TrackType,
  OutputFormat,
  AudioQuality
} from '~/types'

export const useAudioStore = defineStore('audio', {
  state: () => ({
    // Current audio file being processed
    currentFile: null as AudioFile | null,
    
    // Separated audio tracks
    tracks: [] as AudioTrack[],
    
    // Processing state
    processingState: {
      isProcessing: false,
      progress: 0,
      stage: 'idle' as const,
      estimatedTimeRemaining: 0
    } as ProcessingState,
    
    // Separation settings
    separationSettings: {
      method: 'basic' as const,
      outputFormat: 'wav' as const,
      quality: 'high' as const,
      stems: ['vocals', 'drums', 'bass', 'other'] as TrackType[],
      enableNormalization: true,
      enableNoiseReduction: false
    } as SeparationSettings,
    
    // Processing results history
    results: [] as SeparationResult[],
    
    // Global player controls
    playerControls: {
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      volume: 1,
      playbackRate: 1,
      loop: false
    } as PlayerControls,
    
    // UI state
    activeTrack: null as string | null,
    showAdvancedSettings: false,
    darkMode: false
  }),

  getters: {
    // Check if any file is loaded
    hasAudioFile: (state) => state.currentFile !== null,
    
    // Check if processing is in progress
    isProcessing: (state) => state.processingState.isProcessing,
    
    // Get tracks by type
    getTracksByType: (state) => (type: TrackType) => 
      state.tracks.filter(track => track.type === type),
    
    // Get active track
    getActiveTrack: (state) => 
      state.tracks.find(track => track.id === state.activeTrack),
    
    // Get processing progress as percentage
    progressPercentage: (state) => 
      Math.round(state.processingState.progress),
    
    // Check if results are available
    hasResults: (state) => state.results.length > 0,
    
    // Get latest result
    latestResult: (state) => 
      state.results.length > 0 ? state.results[state.results.length - 1] : null,
    
    // Get estimated time remaining formatted
    estimatedTimeFormatted: (state) => {
      const seconds = state.processingState.estimatedTimeRemaining || 0
      const minutes = Math.floor(seconds / 60)
      const remainingSeconds = seconds % 60
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
    },
    
    // Check if current settings are AI-enabled
    isAiMode: (state) => state.separationSettings.method === 'ai-enhanced'
  },

  actions: {
    // Set current audio file
    setCurrentFile(file: AudioFile) {
      this.currentFile = file
      this.tracks = []
      this.activeTrack = null
      this.resetProcessingState()
    },

    // Clear current file and reset state
    clearCurrentFile() {
      this.currentFile = null
      this.tracks = []
      this.activeTrack = null
      this.resetProcessingState()
    },

    // Update processing state
    updateProcessingState(update: Partial<ProcessingState>) {
      this.processingState = { ...this.processingState, ...update }
    },

    // Reset processing state
    resetProcessingState() {
      this.processingState = {
        isProcessing: false,
        progress: 0,
        stage: 'idle',
        estimatedTimeRemaining: 0
      }
    },

    // Start processing
    startProcessing(estimatedTime?: number) {
      this.processingState = {
        isProcessing: true,
        progress: 0,
        stage: 'analyzing',
        estimatedTimeRemaining: estimatedTime || 30
      }
    },

    // Update processing progress
    updateProgress(progress: number, stage?: ProcessingState['stage']) {
      this.processingState.progress = Math.max(0, Math.min(100, progress))
      if (stage) {
        this.processingState.stage = stage
      }
      
      // Update estimated time remaining based on progress
      if (progress > 0 && this.processingState.estimatedTimeRemaining) {
        const elapsed = (progress / 100) * this.processingState.estimatedTimeRemaining
        this.processingState.estimatedTimeRemaining = Math.max(0, 
          this.processingState.estimatedTimeRemaining - elapsed
        )
      }
    },

    // Complete processing
    completeProcessing() {
      this.processingState = {
        isProcessing: false,
        progress: 100,
        stage: 'complete',
        estimatedTimeRemaining: 0
      }
    },

    // Set processing error
    setProcessingError(error: string) {
      this.processingState = {
        isProcessing: false,
        progress: 0,
        stage: 'error',
        error,
        estimatedTimeRemaining: 0
      }
    },

    // Update separation settings
    updateSeparationSettings(settings: Partial<SeparationSettings>) {
      this.separationSettings = { ...this.separationSettings, ...settings }
    },

    // Toggle stem in separation settings
    toggleStem(stem: TrackType) {
      const stems = [...this.separationSettings.stems]
      const index = stems.indexOf(stem)
      
      if (index > -1) {
        stems.splice(index, 1)
      } else {
        stems.push(stem)
      }
      
      this.separationSettings.stems = stems
    },

    // Set separation method
    setSeparationMethod(method: SeparationSettings['method']) {
      this.separationSettings.method = method
    },

    // Set output format
    setOutputFormat(format: OutputFormat) {
      this.separationSettings.outputFormat = format
    },

    // Set audio quality
    setAudioQuality(quality: AudioQuality) {
      this.separationSettings.quality = quality
    },

    // Add separated tracks
    addTracks(tracks: AudioTrack[]) {
      this.tracks.push(...tracks)
    },

    // Update track
    updateTrack(trackId: string, updates: Partial<AudioTrack>) {
      const trackIndex = this.tracks.findIndex(track => track.id === trackId)
      if (trackIndex > -1) {
        this.tracks[trackIndex] = { ...this.tracks[trackIndex], ...updates }
      }
    },

    // Remove track
    removeTrack(trackId: string) {
      this.tracks = this.tracks.filter(track => track.id !== trackId)
      if (this.activeTrack === trackId) {
        this.activeTrack = null
      }
    },

    // Set active track
    setActiveTrack(trackId: string | null) {
      this.activeTrack = trackId
    },

    // Update player controls
    updatePlayerControls(controls: Partial<PlayerControls>) {
      this.playerControls = { ...this.playerControls, ...controls }
    },

    // Play/pause current track
    togglePlayback() {
      this.playerControls.isPlaying = !this.playerControls.isPlaying
    },

    // Set volume
    setVolume(volume: number) {
      this.playerControls.volume = Math.max(0, Math.min(1, volume))
    },

    // Set current time
    setCurrentTime(time: number) {
      this.playerControls.currentTime = Math.max(0, Math.min(this.playerControls.duration, time))
    },

    // Toggle track mute
    toggleTrackMute(trackId: string) {
      const track = this.tracks.find(t => t.id === trackId)
      if (track) {
        track.isMuted = !track.isMuted
      }
    },

    // Set track volume
    setTrackVolume(trackId: string, volume: number) {
      const track = this.tracks.find(t => t.id === trackId)
      if (track) {
        track.volume = Math.max(0, Math.min(1, volume))
      }
    },

    // Add processing result
    addResult(result: SeparationResult) {
      this.results.push(result)
      
      // Keep only last 10 results to prevent memory issues
      if (this.results.length > 10) {
        this.results = this.results.slice(-10)
      }
    },

    // Remove result
    removeResult(resultId: string) {
      this.results = this.results.filter(result => result.id !== resultId)
    },

    // Clear all results
    clearResults() {
      this.results = []
    },

    // Toggle advanced settings visibility
    toggleAdvancedSettings() {
      this.showAdvancedSettings = !this.showAdvancedSettings
    },

    // Toggle dark mode
    toggleDarkMode() {
      this.darkMode = !this.darkMode
      
      // Update HTML class for Tailwind dark mode
      if (typeof window !== 'undefined') {
        document.documentElement.classList.toggle('dark', this.darkMode)
      }
    },

    // Export settings as JSON
    exportSettings() {
      return {
        separationSettings: this.separationSettings,
        darkMode: this.darkMode,
        showAdvancedSettings: this.showAdvancedSettings
      }
    },

    // Import settings from JSON
    importSettings(settings: any) {
      if (settings.separationSettings) {
        this.separationSettings = { ...this.separationSettings, ...settings.separationSettings }
      }
      if (typeof settings.darkMode === 'boolean') {
        this.darkMode = settings.darkMode
      }
      if (typeof settings.showAdvancedSettings === 'boolean') {
        this.showAdvancedSettings = settings.showAdvancedSettings
      }
    },

    // Reset all settings to default
    resetSettings() {
      this.separationSettings = {
        method: 'basic',
        outputFormat: 'wav',
        quality: 'high',
        stems: ['vocals', 'drums', 'bass', 'other'],
        enableNormalization: true,
        enableNoiseReduction: false
      }
      this.showAdvancedSettings = false
    }
  }
})
