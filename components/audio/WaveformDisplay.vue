<template>
  <div class="relative w-full bg-gray-100 rounded-lg border border-gray-200" ref="waveformContainer">
    <!-- Waveform Canvas -->
    <div 
      ref="waveformElement" 
      class="w-full h-full"
      :style="{ height: `${height}px` }"
    ></div>
    
    <!-- Loading Overlay -->
    <div 
      v-if="isLoading" 
      class="absolute inset-0 bg-white/80 dark:bg-gray-900/80 flex items-center justify-center"
    >
      <div class="flex flex-col items-center space-y-2">
        <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
        <p class="text-sm text-gray-600 dark:text-gray-400">Loading waveform...</p>
      </div>
    </div>

    <!-- Error State -->
    <div 
      v-if="error" 
      class="absolute inset-0 bg-red-50 dark:bg-red-900/20 flex items-center justify-center"
    >
      <div class="text-center">
        <svg class="w-8 h-8 text-red-500 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
          <path 
            fill-rule="evenodd" 
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" 
            clip-rule="evenodd"
          />
        </svg>
        <p class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>
      </div>
    </div>

    <!-- Play/Pause Overlay Button -->
    <button
      v-if="!isLoading && !error && audioUrl"
      @click="togglePlayPause"
      class="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/10 transition-colors group"
    >
      <div class="w-16 h-16 bg-white/90 dark:bg-gray-800/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
        <svg 
          v-if="!isPlaying" 
          class="w-8 h-8 text-gray-900 dark:text-gray-100 ml-1" 
          fill="currentColor" 
          viewBox="0 0 20 20"
        >
          <path d="M6.3 2.841A1.5 1.5 0 004 4.11v11.78a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"/>
        </svg>
        <svg 
          v-else 
          class="w-8 h-8 text-gray-900 dark:text-gray-100" 
          fill="currentColor" 
          viewBox="0 0 20 20"
        >
          <path d="M5.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75A.75.75 0 007.25 3h-1.5zM12.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75a.75.75 0 00-.75-.75h-1.5z"/>
        </svg>
      </div>
    </button>
  </div>

  <!-- Controls -->
  <div v-if="showControls && !isLoading && !error" class="mt-4 space-y-3">
    <!-- Progress Bar -->
    <div class="flex items-center space-x-3">
      <span class="text-sm text-gray-500 dark:text-gray-400 w-12">
        {{ formatTime(currentTime) }}
      </span>
      <div class="flex-1 w-full bg-gray-200 rounded-full h-2">
        <div 
          class="bg-blue-600 h-2 rounded-full transition-all duration-100"
          :style="{ width: `${progressPercentage}%` }"
        ></div>
      </div>
      <span class="text-sm text-gray-500 dark:text-gray-400 w-12">
        {{ formatTime(duration) }}
      </span>
    </div>

    <!-- Control Buttons -->
    <div class="flex items-center justify-center space-x-4">
      <!-- Play/Pause -->
      <button
        @click="togglePlayPause"
        class="p-2 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors"
      >
        <svg 
          v-if="!isPlaying" 
          class="w-5 h-5 ml-0.5" 
          fill="currentColor" 
          viewBox="0 0 20 20"
        >
          <path d="M6.3 2.841A1.5 1.5 0 004 4.11v11.78a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"/>
        </svg>
        <svg 
          v-else 
          class="w-5 h-5" 
          fill="currentColor" 
          viewBox="0 0 20 20"
        >
          <path d="M5.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75A.75.75 0 007.25 3h-1.5zM12.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75a.75.75 0 00-.75-.75h-1.5z"/>
        </svg>
      </button>

      <!-- Stop -->
      <button
        @click="stop"
        class="p-2 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
      >
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M5.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h8.5a.75.75 0 00.75-.75V3.75a.75.75 0 00-.75-.75h-8.5z"/>
        </svg>
      </button>

      <!-- Volume Control -->
      <div class="flex items-center space-x-2">
        <button
          @click="toggleMute"
          class="p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
        >
          <svg 
            v-if="volume > 0.5" 
            class="w-5 h-5" 
            fill="currentColor" 
            viewBox="0 0 20 20"
          >
            <path d="M10 3.75a.75.75 0 00-1.264-.546L5.203 6H2.667a.75.75 0 00-.75.75v6.5c0 .414.336.75.75.75h2.536l3.533 2.796A.75.75 0 0010 16.25V3.75zM11.95 5.95a.75.75 0 10-1.414 1.414 2.5 2.5 0 010 3.536l-.707.707a.75.75 0 101.414 1.414l.707-.707a4 4 0 000-5.364z"/>
            <path d="M13.364 2.636a.75.75 0 10-1.414 1.414 6.5 6.5 0 010 9.192l-.707.707a.75.75 0 101.414 1.414l.707-.707a8 8 0 000-11.314z"/>
          </svg>
          <svg 
            v-else-if="volume > 0" 
            class="w-5 h-5" 
            fill="currentColor" 
            viewBox="0 0 20 20"
          >
            <path d="M10 3.75a.75.75 0 00-1.264-.546L5.203 6H2.667a.75.75 0 00-.75.75v6.5c0 .414.336.75.75.75h2.536l3.533 2.796A.75.75 0 0010 16.25V3.75zM11.95 5.95a.75.75 0 10-1.414 1.414 2.5 2.5 0 010 3.536l-.707.707a.75.75 0 101.414 1.414l.707-.707a4 4 0 000-5.364z"/>
          </svg>
          <svg 
            v-else 
            class="w-5 h-5" 
            fill="currentColor" 
            viewBox="0 0 20 20"
          >
            <path d="M10.047 3.75a.75.75 0 00-1.264-.546L5.203 6H2.667a.75.75 0 00-.75.75v6.5c0 .414.336.75.75.75h2.536l3.58 2.796A.75.75 0 0010.047 16.25V3.75z"/>
            <path d="M12.11 8.47a.75.75 0 111.06 1.06L14.232 10l1.061 1.47a.75.75 0 11-1.06 1.06L13.172 11l-1.061 1.47a.75.75 0 11-1.06-1.06L12.11 10.53l-1.061-1.47a.75.75 0 111.06-1.06L13.172 9.47l1.061-1.47z"/>
          </svg>
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          :value="volume"
          @input="setVolume"
          class="w-20 h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

// Props
interface Props {
  audioUrl?: string
  audioFile?: File
  height?: number
  showControls?: boolean
  autoPlay?: boolean
  waveColor?: string
  progressColor?: string
  cursorColor?: string
}

const props = withDefaults(defineProps<Props>(), {
  height: 128,
  showControls: true,
  autoPlay: false,
  waveColor: '#e5e7eb',
  progressColor: '#3b82f6',
  cursorColor: '#ef4444'
})

// Emits
const emit = defineEmits<{
  ready: [duration: number]
  play: []
  pause: []
  timeUpdate: [currentTime: number]
  error: [error: string]
}>()

// Composables
const { 
  initWaveform, 
  loadAudioFile, 
  loadAudioUrl, 
  playPause, 
  stop: stopPlayback,
  setVolume: setWaveformVolume,
  playerControls,
  isLoading,
  error,
  formatTime,
  destroy
} = useWaveform()

// Template refs
const waveformContainer = ref<HTMLElement>()
const waveformElement = ref<HTMLElement>()

// Computed properties
const isPlaying = computed(() => playerControls.value.isPlaying)
const currentTime = computed(() => playerControls.value.currentTime)
const duration = computed(() => playerControls.value.duration)
const volume = computed(() => playerControls.value.volume)

const progressPercentage = computed(() => {
  if (duration.value === 0) return 0
  return (currentTime.value / duration.value) * 100
})

// Methods
const togglePlayPause = async () => {
  try {
    await playPause()
    emit(isPlaying.value ? 'play' : 'pause')
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Playback failed'
    emit('error', errorMessage)
  }
}

const stop = () => {
  stopPlayback()
}

const toggleMute = () => {
  const newVolume = volume.value > 0 ? 0 : 1
  setWaveformVolume(newVolume)
}

const setVolume = (event: Event) => {
  const target = event.target as HTMLInputElement
  const newVolume = parseFloat(target.value)
  setWaveformVolume(newVolume)
}

// Initialize waveform
const initializeWaveform = async () => {
  if (!waveformElement.value) return

  try {
    await initWaveform(waveformElement.value, {
      container: waveformElement.value,
      height: props.height,
      waveColor: props.waveColor,
      progressColor: props.progressColor,
      cursorColor: props.cursorColor,
      responsive: true,
      normalize: true,
      backend: 'WebAudio'
    })

    // Load audio if provided
    if (props.audioFile) {
      await loadAudioFile(props.audioFile)
    } else if (props.audioUrl) {
      await loadAudioUrl(props.audioUrl)
    }

    // Auto play if enabled
    if (props.autoPlay) {
      await playPause()
    }

    emit('ready', duration.value)
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Failed to initialize waveform'
    emit('error', errorMessage)
  }
}

// Watch for audio changes
watch(
  [() => props.audioFile, () => props.audioUrl],
  async () => {
    if (props.audioFile) {
      await loadAudioFile(props.audioFile)
    } else if (props.audioUrl) {
      await loadAudioUrl(props.audioUrl)
    }
  }
)

// Watch for time updates
watch(currentTime, (newTime) => {
  emit('timeUpdate', newTime)
})

// Watch for errors
watch(error, (newError) => {
  if (newError) {
    emit('error', newError)
  }
})

// Lifecycle
onMounted(() => {
  nextTick(() => {
    initializeWaveform()
  })
})

onUnmounted(() => {
  destroy()
})

// Expose methods
defineExpose({
  play: playPause,
  pause: playPause,
  stop: stopPlayback,
  setVolume: setWaveformVolume,
  getCurrentTime: () => currentTime.value,
  getDuration: () => duration.value,
  isPlaying: () => isPlaying.value
})
</script>
