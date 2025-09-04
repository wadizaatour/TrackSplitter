<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Header -->
      <div class="text-center mb-8">
        <h1 class="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Track Splitter
        </h1>
        <p class="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Upload your audio file and separate it into individual tracks using AI or basic processing.
        </p>
      </div>

      <!-- Main Content -->
      <div class="grid lg:grid-cols-3 gap-8">
        <!-- Upload and Settings Panel -->
        <div class="lg:col-span-1">
          <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 space-y-6">
            <!-- File Upload and Demo Song -->
            <div>
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Upload Audio File
              </h3>
              <div class="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center cursor-pointer hover:border-blue-400 dark:hover:border-blue-500 transition-colors">
                <input
                  ref="fileInput"
                  type="file"
                  accept="audio/*"
                  class="hidden"
                  @change="handleFileSelect"
                />
                <div class="flex flex-col items-center space-y-4" @click="triggerFileSelect">
                  <div class="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                    <svg class="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
                    </svg>
                  </div>
                  <div class="text-center">
                    <p class="text-sm font-medium text-gray-900 dark:text-gray-100">
                      Click to upload
                    </p>
                    <p class="text-xs text-gray-500 dark:text-gray-400">
                      MP3, WAV, FLAC, AAC (max 100MB)
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  class="mt-6 w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
                  @click.stop="loadDemoSong"
                >
                  Load Demo Song
                </button>
              </div>
            </div>

            <!-- Current File Info -->
            <div v-if="currentFile" class="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <h4 class="font-medium text-blue-900 dark:text-blue-100 mb-2">Current File</h4>
              <p class="text-sm text-blue-800 dark:text-blue-200">{{ currentFile.name }}</p>
              <p class="text-xs text-blue-600 dark:text-blue-300">
                {{ formatDuration(currentFile.duration) }} • {{ formatFileSize(currentFile.size) }}
              </p>
            </div>

            <!-- Separation Method -->
            <div>
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Separation Method
              </h3>
              <div class="space-y-3">
                <label class="flex items-center p-3 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <input
                    v-model="separationMethod"
                    type="radio"
                    value="basic"
                    class="text-blue-600"
                  />
                  <div class="ml-3">
                    <p class="font-medium text-gray-900 dark:text-white">Basic Separation</p>
                    <p class="text-sm text-gray-500 dark:text-gray-400">
                      Fast frequency-based separation
                    </p>
                  </div>
                </label>
                
                <label class="flex items-center p-3 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <input
                    v-model="separationMethod"
                    type="radio"
                    value="ai-enhanced"
                    class="text-blue-600"
                  />
                  <div class="ml-3">
                    <p class="font-medium text-gray-900 dark:text-white">AI-Enhanced</p>
                    <p class="text-sm text-gray-500 dark:text-gray-400">
                      High-quality AI-powered separation
                    </p>
                  </div>
                </label>
              </div>
            </div>

            <!-- Stems Selection -->
            <div>
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Tracks to Extract
              </h3>
              <div class="grid grid-cols-2 gap-2">
                <label
                  v-for="stem in availableStems"
                  :key="stem.type"
                  class="flex items-center p-2 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <input
                    v-model="selectedStems"
                    type="checkbox"
                    :value="stem.type"
                    class="text-blue-600"
                  />
                  <span class="ml-2 text-sm font-medium text-gray-900 dark:text-white">
                    {{ stem.label }}
                  </span>
                </label>
              </div>
            </div>

            <!-- Quality Settings -->
            <div>
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Output Settings
              </h3>
              <div class="space-y-3">
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Format
                  </label>
                  <select
                    v-model="outputFormat"
                    class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="wav">WAV (Uncompressed)</option>
                    <option value="mp3">MP3 (Compressed)</option>
                    <option value="flac">FLAC (Lossless)</option>
                  </select>
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Quality
                  </label>
                  <select
                    v-model="quality"
                    class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="high">High Quality</option>
                    <option value="medium">Medium Quality</option>
                    <option value="low">Low Quality (Fast)</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Process Button -->
            <button
              @click="startSeparation"
              :disabled="!currentFile || isProcessing || selectedStems.length === 0"
              class="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
            >
              <span v-if="!isProcessing">
                {{ separationMethod === 'ai-enhanced' ? 'Start AI Separation' : 'Start Basic Separation' }}
              </span>
              <span v-else class="flex items-center justify-center">
                <svg class="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            </button>
          </div>
        </div>

        <!-- Waveform and Results Panel -->
        <div class="lg:col-span-2">
          <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <!-- Waveform Display -->
            <div v-if="currentFile" class="mb-8">
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Original Audio
              </h3>
              <div class="w-full h-32 bg-gray-100 dark:bg-gray-800 rounded-lg border-2 border-gray-200 dark:border-gray-600">
                <!-- Simple waveform placeholder -->
                <div class="w-full h-full flex items-center justify-center">
                  <p class="text-gray-500 dark:text-gray-400">Audio waveform will appear here</p>
                </div>
              </div>
            </div>

            <!-- Processing Status -->
            <div v-if="isProcessing" class="mb-8">
              <div class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
                <div class="flex items-center justify-between mb-4">
                  <h3 class="text-lg font-semibold text-blue-900 dark:text-blue-100">
                    Processing Audio
                  </h3>
                  <span class="text-sm text-blue-600 dark:text-blue-300">
                    {{ Math.round(processingProgress) }}%
                  </span>
                </div>
                
                <div class="w-full bg-blue-200 dark:bg-blue-800 rounded-full h-2 mb-4">
                  <div 
                    class="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    :style="{ width: `${processingProgress}%` }"
                  ></div>
                </div>
                
                <p class="text-sm text-blue-800 dark:text-blue-200">
                  {{ processingStage === 'analyzing' ? 'Analyzing audio...' : 
                     processingStage === 'separating' ? 'Separating tracks...' : 
                     processingStage === 'generating' ? 'Generating output files...' : 
                     'Processing...' }}
                </p>
                
                <p v-if="estimatedTime > 0" class="text-xs text-blue-600 dark:text-blue-300 mt-2">
                  Estimated time remaining: {{ formatTime(estimatedTime) }}
                </p>
              </div>
            </div>

            <!-- Results -->
            <div v-if="separatedTracks.length > 0" class="space-y-4">
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
                Separated Tracks
              </h3>
              
              <div class="grid gap-4">
                <div
                  v-for="track in separatedTracks"
                  :key="track.id"
                  class="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg p-4"
                >
                  <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-3">
                      <!-- Track Icon -->
                      <div class="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                        <svg class="w-5 h-5 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.369 4.369 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z"/>
                        </svg>
                      </div>
                      
                      <!-- Track Info -->
                      <div>
                        <p class="font-medium text-gray-900 dark:text-white capitalize">
                          {{ track.type }}
                        </p>
                        <p class="text-sm text-gray-500 dark:text-gray-400">
                          {{ formatDuration(track.duration) }}
                        </p>
                      </div>
                    </div>

                    <!-- Controls -->
                    <div class="flex items-center space-x-2">
                      <!-- Play/Pause -->
                      <button
                        @click="toggleTrackPlayback(track.id)"
                        class="p-2 text-gray-400 hover:text-blue-500 transition-colors"
                      >
                        <svg 
                          v-if="activeTrack !== track.id || !isPlaying" 
                          class="w-5 h-5" 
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

                      <!-- Download -->
                      <button
                        @click="downloadTrack(track)"
                        class="p-2 text-gray-400 hover:text-green-500 transition-colors"
                      >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-4-4m4 4l4-4m-6 8h12a2 2 0 002-2v-9a2 2 0 00-2-2H6a2 2 0 00-2 2v9a2 2 0 002 2z"/>
                        </svg>
                      </button>
                    </div>
                  </div>

                  <!-- Volume Control -->
                  <div class="mt-3 flex items-center space-x-3">
                    <span class="text-xs text-gray-500 dark:text-gray-400 w-12">Volume</span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      :value="track.volume"
                      @input="setTrackVolume(track.id, $event)"
                      class="flex-1 h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer"
                    />
                    <button
                      @click="toggleTrackMute(track.id)"
                      class="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                    >
                      <svg 
                        v-if="!track.isMuted" 
                        class="w-4 h-4" 
                        fill="currentColor" 
                        viewBox="0 0 20 20"
                      >
                        <path d="M10 3.75a.75.75 0 00-1.264-.546L5.203 6H2.667a.75.75 0 00-.75.75v6.5c0 .414.336.75.75.75h2.536l3.533 2.796A.75.75 0 0010 16.25V3.75z"/>
                      </svg>
                      <svg 
                        v-else 
                        class="w-4 h-4" 
                        fill="currentColor" 
                        viewBox="0 0 20 20"
                      >
                        <path d="M10.047 3.75a.75.75 0 00-1.264-.546L5.203 6H2.667a.75.75 0 00-.75.75v6.5c0 .414.336.75.75.75h2.536l3.58 2.796A.75.75 0 0010.047 16.25V3.75z"/>
                        <path d="M12.11 8.47a.75.75 0 111.06 1.06L14.232 10l1.061 1.47a.75.75 0 11-1.06 1.06L13.172 11l-1.061 1.47a.75.75 0 11-1.06-1.06L12.11 10.53l-1.061-1.47a.75.75 0 111.06-1.06L13.172 9.47l1.061-1.47z"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Download All -->
              <div class="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  @click="downloadAll"
                  class="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
                >
                  Download All Tracks
                </button>
              </div>
            </div>

            <!-- Empty State -->
            <div v-if="!currentFile && !isProcessing && separatedTracks.length === 0" class="text-center py-12">
              <div class="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
                </svg>
              </div>
              <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No Audio File Selected
              </h3>
              <p class="text-gray-500 dark:text-gray-400">
                Upload an audio file to get started with track separation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useBasicSeparator } from '~/composables/useBasicSeparator'

// State
const fileInput = ref<HTMLInputElement>()
const currentFile = ref<any>(null)
const separationMethod = ref('basic')
const selectedStems = ref(['vocals', 'drums', 'bass', 'other'])
const outputFormat = ref('wav')
const quality = ref('high')
const isProcessing = ref(false)
const processingProgress = ref(0)
const processingStage = ref('idle')
const estimatedTime = ref(0)
const separatedTracks = ref<any[]>([])
const activeTrack = ref<string | null>(null)
const isPlaying = ref(false)

// Available stems
const availableStems = [
  { type: 'vocals', label: 'Vocals' },
  { type: 'drums', label: 'Drums' },
  { type: 'bass', label: 'Bass' },
  { type: 'other', label: 'Other' }
]

// Utility functions
const formatDuration = (seconds: number): string => {
  if (!isFinite(seconds)) return '0:00'
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.floor(seconds % 60)
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

// Basic separation composable
const { isProcessing: sepProcessing, progress: sepProgress, error: sepError, separate } = useBasicSeparator()

// File handling
const triggerFileSelect = () => {
  if (fileInput.value) {
    fileInput.value.click()
  }
}

const handleFileSelect = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    await setCurrentFileFromFile(file)
  }
}

// Load demo song from public folder
const loadDemoSong = async () => {
  try {
    const response = await fetch('/demo-song.mp3')
    const blob = await response.blob()
    const file = new File([blob], 'demo-song.mp3', { type: 'audio/mp3' })
    await setCurrentFileFromFile(file)
  } catch (error) {
    console.error('Failed to load demo song:', error)
  }
}

const setCurrentFileFromFile = async (file: File) => {
  // Create a simple file object for demo
  currentFile.value = {
    id: Date.now().toString(),
    name: file.name,
    file,
    duration: 180, // Will be updated after separation
    size: file.size,
    type: file.type,
    url: URL.createObjectURL(file)
  }
  // Reset previous results
  separatedTracks.value = []
}

// Processing
const startSeparation = async () => {
  if (!currentFile.value) return
  isProcessing.value = true
  processingProgress.value = 0
  processingStage.value = 'analyzing'
  estimatedTime.value = separationMethod.value === 'ai-enhanced' ? 30 : 10

  try {
    // Only implement basic separation for now
    if (separationMethod.value === 'basic') {
      processingStage.value = 'separating'
      // Use the composable
      const stems = await separate(currentFile.value.file, selectedStems.value)
      separatedTracks.value = stems.map(stem => ({
        id: `${stem.type}_${Date.now()}`,
        name: `${currentFile.value.name}_${stem.type}`,
        type: stem.type,
        duration: stem.duration,
        volume: 1,
        isMuted: false,
        isPlaying: false,
        url: stem.url
      }))
      processingProgress.value = 100
      processingStage.value = 'complete'
    } else {
      // AI separation not implemented
      alert('AI separation is not implemented yet. Please use Basic Separation.')
    }
  } catch (e) {
    console.error('Separation failed:', e)
    separatedTracks.value = []
    processingStage.value = 'error'
  } finally {
    isProcessing.value = false
  }
}

// Playback controls
const toggleTrackPlayback = (trackId: string) => {
  if (activeTrack.value === trackId) {
    isPlaying.value = !isPlaying.value
  } else {
    activeTrack.value = trackId
    isPlaying.value = true
  }
}

const setTrackVolume = (trackId: string, event: Event) => {
  const target = event.target as HTMLInputElement
  const volume = parseFloat(target.value)
  const track = separatedTracks.value.find(t => t.id === trackId)
  if (track) {
    track.volume = volume
  }
}

const toggleTrackMute = (trackId: string) => {
  const track = separatedTracks.value.find(t => t.id === trackId)
  if (track) {
    track.isMuted = !track.isMuted
  }
}

// Download functions
const downloadTrack = (track: any) => {
  const link = document.createElement('a')
  link.href = track.url
  link.download = `${track.name}.${outputFormat.value}`
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const downloadAll = () => {
  separatedTracks.value.forEach(track => {
    setTimeout(() => downloadTrack(track), 100)
  })
}
</script>
