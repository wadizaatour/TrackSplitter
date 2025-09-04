<template>
  <div class="w-full max-w-2xl mx-auto">
    <div 
      class="relative border-2 border-dashed border-gray-300 rounded-lg p-8 text-center transition-colors duration-200 ease-in-out hover:border-blue-400 hover:bg-blue-50"
      :class="{ 'border-blue-500 bg-blue-50': isDragOver }"
      @drop="handleDrop"
      @dragover.prevent="handleDragOver"
      @dragleave="handleDragLeave"
    >
      <input
        ref="fileInput"
        type="file"
        accept="audio/*"
        @change="handleFileSelect"
        class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
      
      <div class="flex flex-col items-center space-y-4">
        <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
          <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
          </svg>
        </div>
        
        <div>
          <h3 class="text-lg font-medium text-gray-900 mb-2">Upload Audio File</h3>
          <p class="text-sm text-gray-500">
            Drag and drop your audio file here, or 
            <span class="text-blue-600 font-medium cursor-pointer hover:text-blue-700">browse</span>
          </p>
          <p class="text-xs text-gray-400 mt-1">
            Supports MP3, WAV, M4A, and other audio formats
          </p>
        </div>
        
        <button 
          type="button"
          class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium"
          @click="triggerFileSelect"
        >
          Choose File
        </button>
      </div>
    </div>
    
    <!-- File Info Display -->
    <div v-if="fileInfo" class="mt-4 p-4 bg-gray-50 rounded-lg">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
            </svg>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-900">{{ fileInfo.name }}</p>
            <p class="text-xs text-gray-500">{{ formatFileSize(fileInfo.size) }}</p>
          </div>
        </div>
        <button 
          @click="clearFile"
          class="text-gray-400 hover:text-red-500 transition-colors duration-200"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface FileInfo {
  name: string
  size: number
  type: string
  file: File
}

const emit = defineEmits<{
  fileSelected: [file: File]
}>()

const fileInput = ref<HTMLInputElement>()
const isDragOver = ref(false)
const fileInfo = ref<FileInfo | null>(null)

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  isDragOver.value = false
  
  const files = e.dataTransfer?.files
  if (files && files.length > 0) {
    processFile(files[0])
  }
}

const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
  isDragOver.value = true
}

const handleDragLeave = () => {
  isDragOver.value = false
}

const handleFileSelect = (e: Event) => {
  const target = e.target as HTMLInputElement
  const files = target.files
  if (files && files.length > 0) {
    processFile(files[0])
  }
}

const triggerFileSelect = () => {
  fileInput.value?.click()
}

const processFile = (file: File) => {
  if (!file.type.startsWith('audio/')) {
    alert('Please select an audio file')
    return
  }
  
  fileInfo.value = {
    name: file.name,
    size: file.size,
    type: file.type,
    file
  }
  
  emit('fileSelected', file)
}

const clearFile = () => {
  fileInfo.value = null
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
</script>
