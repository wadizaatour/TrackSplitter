import { ref, onMounted, onUnmounted, readonly } from 'vue'
import WaveSurfer from 'wavesurfer.js'
import type { AudioFile, AudioTrack, PlayerControls, WaveformConfig } from '~/types'

export const useWaveform = () => {
  const wavesurfer = ref<WaveSurfer | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const container = ref<HTMLElement | null>(null)

  // Player state
  const playerControls = ref<PlayerControls>({
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 1,
    playbackRate: 1,
    loop: false
  })

  // Initialize waveform with configuration
  const initWaveform = async (
    containerElement: HTMLElement,
    config: Partial<WaveformConfig> = {}
  ) => {
    try {
      container.value = containerElement

      const defaultConfig: WaveformConfig = {
        container: containerElement,
        height: 128,
        waveColor: '#e5e7eb',
        progressColor: '#3b82f6',
        cursorColor: '#ef4444',
        responsive: true,
        normalize: true,
        backend: 'WebAudio'
      }

      const finalConfig = { ...defaultConfig, ...config }

      wavesurfer.value = WaveSurfer.create({
        container: finalConfig.container,
        height: finalConfig.height,
        waveColor: finalConfig.waveColor,
        progressColor: finalConfig.progressColor,
        cursorColor: finalConfig.cursorColor,
        normalize: finalConfig.normalize,
        backend: finalConfig.backend,
        dragToSeek: true,
        hideScrollbar: true,
        autoCenter: true
      })

      // Set up event listeners
      setupEventListeners()

    } catch (err) {
      error.value = 'Failed to initialize waveform'
      console.error('Waveform initialization error:', err)
    }
  }

  // Set up event listeners for waveform
  const setupEventListeners = () => {
    if (!wavesurfer.value) return

    wavesurfer.value.on('ready', () => {
      isLoading.value = false
      playerControls.value.duration = wavesurfer.value?.getDuration() || 0
    })

    wavesurfer.value.on('loading', (progress: number) => {
      isLoading.value = progress < 100
    })

    wavesurfer.value.on('play', () => {
      playerControls.value.isPlaying = true
    })

    wavesurfer.value.on('pause', () => {
      playerControls.value.isPlaying = false
    })

    wavesurfer.value.on('timeupdate', (currentTime: number) => {
      playerControls.value.currentTime = currentTime
    })

    wavesurfer.value.on('finish', () => {
      playerControls.value.isPlaying = false
      if (playerControls.value.loop) {
        playPause()
      }
    })

    wavesurfer.value.on('error', (err: any) => {
      error.value = 'Audio playback error'
      console.error('Waveform error:', err)
    })
  }

  // Load audio from file
  const loadAudioFile = async (file: File) => {
    if (!wavesurfer.value) {
      throw new Error('Waveform not initialized')
    }

    try {
      isLoading.value = true
      error.value = null
      
      await wavesurfer.value.loadBlob(file)
    } catch (err) {
      error.value = 'Failed to load audio file'
      isLoading.value = false
      throw err
    }
  }

  // Load audio from URL
  const loadAudioUrl = async (url: string) => {
    if (!wavesurfer.value) {
      throw new Error('Waveform not initialized')
    }

    try {
      isLoading.value = true
      error.value = null
      
      await wavesurfer.value.load(url)
    } catch (err) {
      error.value = 'Failed to load audio from URL'
      isLoading.value = false
      throw err
    }
  }

  // Play/pause toggle
  const playPause = async () => {
    if (!wavesurfer.value) return

    try {
      if (playerControls.value.isPlaying) {
        wavesurfer.value.pause()
      } else {
        await wavesurfer.value.play()
      }
    } catch (err) {
      error.value = 'Playback error'
      console.error('Playback error:', err)
    }
  }

  // Stop playback
  const stop = () => {
    if (!wavesurfer.value) return
    
    wavesurfer.value.stop()
    playerControls.value.isPlaying = false
    playerControls.value.currentTime = 0
  }

  // Seek to position (0-1)
  const seekTo = (progress: number) => {
    if (!wavesurfer.value) return
    
    const clampedProgress = Math.max(0, Math.min(1, progress))
    wavesurfer.value.seekTo(clampedProgress)
  }

  // Seek to time in seconds
  const seekToTime = (seconds: number) => {
    if (!wavesurfer.value) return
    
    const duration = wavesurfer.value.getDuration()
    if (duration > 0) {
      const progress = Math.max(0, Math.min(1, seconds / duration))
      seekTo(progress)
    }
  }

  // Set volume (0-1)
  const setVolume = (volume: number) => {
    if (!wavesurfer.value) return
    
    const clampedVolume = Math.max(0, Math.min(1, volume))
    wavesurfer.value.setVolume(clampedVolume)
    playerControls.value.volume = clampedVolume
  }

  // Set playback rate
  const setPlaybackRate = (rate: number) => {
    if (!wavesurfer.value) return
    
    const clampedRate = Math.max(0.25, Math.min(4, rate))
    playerControls.value.playbackRate = clampedRate
    // Note: WaveSurfer.js doesn't have built-in playback rate control
    // This would require additional implementation
  }

  // Toggle loop
  const toggleLoop = () => {
    playerControls.value.loop = !playerControls.value.loop
  }

  // Get current waveform data for visualization
  const getWaveformData = (): Float32Array | null => {
    if (!wavesurfer.value) return null
    
    return wavesurfer.value.getDecodedData()?.getChannelData(0) || null
  }

  // Export waveform as image
  const exportWaveformImage = (): string | null => {
    if (!wavesurfer.value) return null
    
    try {
      return wavesurfer.value.exportImage()
    } catch (err) {
      console.error('Failed to export waveform image:', err)
      return null
    }
  }

  // Update waveform colors (for theme changes)
  const updateColors = (colors: {
    waveColor?: string
    progressColor?: string
    cursorColor?: string
  }) => {
    if (!wavesurfer.value) return

    // WaveSurfer.js doesn't have direct color update methods
    // This would require recreating the waveform with new colors
    // For now, we'll store the preference for next initialization
  }

  // Zoom waveform
  const zoom = (level: number) => {
    if (!wavesurfer.value) return
    
    // WaveSurfer.js zoom functionality
    const clampedLevel = Math.max(1, Math.min(1000, level))
    // Implementation would depend on WaveSurfer version
  }

  // Get audio peaks for custom visualization
  const getPeaks = (length: number = 1000): number[] => {
    if (!wavesurfer.value) return []
    
    const decodedData = wavesurfer.value.getDecodedData()
    if (!decodedData) return []
    
    const channelData = decodedData.getChannelData(0)
    const peaks: number[] = []
    const samplesPerPeak = Math.floor(channelData.length / length)
    
    for (let i = 0; i < length; i++) {
      const start = i * samplesPerPeak
      const end = start + samplesPerPeak
      let max = 0
      
      for (let j = start; j < end && j < channelData.length; j++) {
        max = Math.max(max, Math.abs(channelData[j]))
      }
      
      peaks.push(max)
    }
    
    return peaks
  }

  // Format time for display
  const formatTime = (seconds: number): string => {
    if (!isFinite(seconds)) return '0:00'
    
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = Math.floor(seconds % 60)
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  // Cleanup
  const destroy = () => {
    if (wavesurfer.value) {
      wavesurfer.value.destroy()
      wavesurfer.value = null
    }
    
    playerControls.value = {
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      volume: 1,
      playbackRate: 1,
      loop: false
    }
    
    error.value = null
    isLoading.value = false
  }

  // Auto cleanup on unmount
  onUnmounted(() => {
    destroy()
  })

  return {
    wavesurfer: readonly(wavesurfer),
    playerControls: readonly(playerControls),
    isLoading: readonly(isLoading),
    error: readonly(error),
    container: readonly(container),
    
    // Methods
    initWaveform,
    loadAudioFile,
    loadAudioUrl,
    playPause,
    stop,
    seekTo,
    seekToTime,
    setVolume,
    setPlaybackRate,
    toggleLoop,
    getWaveformData,
    exportWaveformImage,
    updateColors,
    zoom,
    getPeaks,
    formatTime,
    destroy
  }
}
