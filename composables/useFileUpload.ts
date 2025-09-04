import type { AudioFile, AudioError } from '~/types'

export const useFileUpload = () => {
  const allowedFormats = ['audio/mp3', 'audio/wav', 'audio/flac', 'audio/aac', 'audio/ogg']
  const maxFileSize = 100 * 1024 * 1024 // 100MB

  // Validate audio file
  const validateFile = (file: File): AudioError | null => {
    // Check file type
    if (!allowedFormats.includes(file.type)) {
      return {
        code: 'UNSUPPORTED_FORMAT',
        message: `Unsupported file format: ${file.type}`,
        details: `Supported formats: ${allowedFormats.join(', ')}`,
        timestamp: new Date()
      }
    }

    // Check file size
    if (file.size > maxFileSize) {
      return {
        code: 'FILE_TOO_LARGE',
        message: 'File size exceeds maximum limit',
        details: `Maximum file size: ${formatFileSize(maxFileSize)}`,
        timestamp: new Date()
      }
    }

    return null
  }

  // Create AudioFile object from File
  const createAudioFile = async (file: File): Promise<AudioFile> => {
    // Validate file first
    const error = validateFile(file)
    if (error) {
      throw error
    }

    // Get audio duration
    const duration = await getAudioDuration(file)

    // Create object URL for the file
    const url = URL.createObjectURL(file)

    return {
      id: generateId(),
      name: file.name,
      file,
      duration,
      size: file.size,
      type: file.type,
      url
    }
  }

  // Get audio duration from file
  const getAudioDuration = (file: File): Promise<number> => {
    return new Promise((resolve, reject) => {
      const audio = new Audio()
      const url = URL.createObjectURL(file)

      audio.addEventListener('loadedmetadata', () => {
        URL.revokeObjectURL(url)
        resolve(audio.duration || 0)
      })

      audio.addEventListener('error', () => {
        URL.revokeObjectURL(url)
        reject(new Error('Failed to load audio metadata'))
      })

      audio.src = url
    })
  }

  // Handle file drop
  const handleFileDrop = async (event: DragEvent): Promise<AudioFile[]> => {
    event.preventDefault()
    
    const files = Array.from(event.dataTransfer?.files || [])
    const audioFiles: AudioFile[] = []
    const errors: AudioError[] = []

    for (const file of files) {
      try {
        const audioFile = await createAudioFile(file)
        audioFiles.push(audioFile)
      } catch (error) {
        errors.push(error as AudioError)
      }
    }

    if (errors.length > 0 && audioFiles.length === 0) {
      throw errors[0] // Throw first error if no files were processed
    }

    return audioFiles
  }

  // Handle file input change
  const handleFileInput = async (event: Event): Promise<AudioFile[]> => {
    const target = event.target as HTMLInputElement
    const files = Array.from(target.files || [])
    
    if (files.length === 0) {
      return []
    }

    const audioFiles: AudioFile[] = []
    const errors: AudioError[] = []

    for (const file of files) {
      try {
        const audioFile = await createAudioFile(file)
        audioFiles.push(audioFile)
      } catch (error) {
        errors.push(error as AudioError)
      }
    }

    // Clear the input
    target.value = ''

    if (errors.length > 0 && audioFiles.length === 0) {
      throw errors[0]
    }

    return audioFiles
  }

  // Format file size for display
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'

    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  // Format duration for display
  const formatDuration = (seconds: number): string => {
    if (!isFinite(seconds)) return '0:00'

    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const remainingSeconds = Math.floor(seconds % 60)

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
    }

    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  // Generate unique ID
  const generateId = (): string => {
    return `audio_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  // Check if file type is supported
  const isFileTypeSupported = (file: File): boolean => {
    return allowedFormats.includes(file.type)
  }

  // Get file extension from name
  const getFileExtension = (filename: string): string => {
    return filename.split('.').pop()?.toLowerCase() || ''
  }

  // Create file input element programmatically
  const createFileInput = (options: {
    multiple?: boolean
    accept?: string
  } = {}): HTMLInputElement => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = options.accept || allowedFormats.join(',')
    input.multiple = options.multiple || false
    input.style.display = 'none'
    
    return input
  }

  // Trigger file selection dialog
  const selectFiles = (options: {
    multiple?: boolean
    accept?: string
  } = {}): Promise<AudioFile[]> => {
    return new Promise((resolve, reject) => {
      const input = createFileInput(options)
      
      input.addEventListener('change', async (event) => {
        try {
          const files = await handleFileInput(event)
          resolve(files)
        } catch (error) {
          reject(error)
        } finally {
          document.body.removeChild(input)
        }
      })

      input.addEventListener('cancel', () => {
        document.body.removeChild(input)
        resolve([])
      })

      document.body.appendChild(input)
      input.click()
    })
  }

  // Download file
  const downloadFile = (url: string, filename: string) => {
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.style.display = 'none'
    
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Cleanup file URLs
  const cleanupFileUrl = (url: string) => {
    if (url.startsWith('blob:')) {
      URL.revokeObjectURL(url)
    }
  }

  // Get audio file info
  const getAudioInfo = async (file: File): Promise<{
    duration: number
    sampleRate?: number
    channels?: number
    bitRate?: number
  }> => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const arrayBuffer = await file.arrayBuffer()
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer)
      
      await audioContext.close()

      return {
        duration: audioBuffer.duration,
        sampleRate: audioBuffer.sampleRate,
        channels: audioBuffer.numberOfChannels,
        bitRate: Math.round((file.size * 8) / audioBuffer.duration)
      }
    } catch (error) {
      // Fallback to basic duration detection
      const duration = await getAudioDuration(file)
      return { duration }
    }
  }

  return {
    allowedFormats,
    maxFileSize,
    validateFile,
    createAudioFile,
    getAudioDuration,
    handleFileDrop,
    handleFileInput,
    formatFileSize,
    formatDuration,
    generateId,
    isFileTypeSupported,
    getFileExtension,
    createFileInput,
    selectFiles,
    downloadFile,
    cleanupFileUrl,
    getAudioInfo
  }
}
