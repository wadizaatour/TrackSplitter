// Basic audio separation using Web Audio API
// This composable provides a function to separate an audio file into stems using simple bandpass filters.
// Note: This is a very basic approach and will not produce perfect results, but works as a demo.

import { ref } from 'vue'

export interface SeparatedStem {
  type: string
  label: string
  url: string
  blob: Blob
  duration: number
}

export function useBasicSeparator() {
  const isProcessing = ref(false)
  const progress = ref(0)
  const error = ref<string | null>(null)

  // Frequency ranges for each stem (Hz)
  const stemFilters = {
    bass:    { type: 'bandpass', freq: 100, q: 1 }, // 20-250Hz
    drums:   { type: 'bandpass', freq: 1500, q: 0.7 }, // 60-5000Hz
    vocals:  { type: 'bandpass', freq: 2000, q: 1 }, // 300-3400Hz
    other:   { type: 'allpass', freq: 1000, q: 1 } // everything else
  }

  // Main separation function
  async function separate(file: File, stems: string[] = ['bass','drums','vocals','other']): Promise<SeparatedStem[]> {
    isProcessing.value = true
    progress.value = 0
    error.value = null
    try {
      // Decode audio
      const arrayBuffer = await file.arrayBuffer()
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
      const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer.slice(0))
      const duration = audioBuffer.duration
      const sampleRate = audioBuffer.sampleRate
      const numChannels = audioBuffer.numberOfChannels
      const stemsOut: SeparatedStem[] = []
      let stemIdx = 0
      for (const stem of stems) {
        progress.value = Math.round((stemIdx / stems.length) * 100)
        // Create offline context for rendering
        const offlineCtx = new OfflineAudioContext(numChannels, audioBuffer.length, sampleRate)
        // Source
        const source = offlineCtx.createBufferSource()
        source.buffer = audioBuffer
        // Filter
        let filter: BiquadFilterNode
        if (stem === 'other') {
          // For 'other', just pass through (allpass)
          filter = offlineCtx.createBiquadFilter()
          filter.type = 'allpass'
        } else {
          filter = offlineCtx.createBiquadFilter()
          filter.type = stemFilters[stem].type as BiquadFilterType
          filter.frequency.value = stemFilters[stem].freq
          filter.Q.value = stemFilters[stem].q
        }
        // Connect
        source.connect(filter)
        filter.connect(offlineCtx.destination)
        // Start
        source.start()
        // Render
        const renderedBuffer = await offlineCtx.startRendering()
        // Encode to WAV (simple PCM)
        const wavBlob = encodeWAV(renderedBuffer)
        const url = URL.createObjectURL(wavBlob)
        stemsOut.push({
          type: stem,
          label: stem.charAt(0).toUpperCase() + stem.slice(1),
          url,
          blob: wavBlob,
          duration
        })
        stemIdx++
      }
      progress.value = 100
      isProcessing.value = false
      return stemsOut
    } catch (e: any) {
      error.value = e.message || 'Separation failed.'
      isProcessing.value = false
      throw e
    }
  }

  // Simple WAV encoder for AudioBuffer
  function encodeWAV(buffer: AudioBuffer): Blob {
    const numChannels = buffer.numberOfChannels
    const sampleRate = buffer.sampleRate
    const length = buffer.length * numChannels * 2 + 44
    const arrayBuffer = new ArrayBuffer(length)
    const view = new DataView(arrayBuffer)
    // RIFF identifier
    writeString(view, 0, 'RIFF')
    view.setUint32(4, 36 + buffer.length * numChannels * 2, true)
    writeString(view, 8, 'WAVE')
    // fmt chunk
    writeString(view, 12, 'fmt ')
    view.setUint32(16, 16, true)
    view.setUint16(20, 1, true)
    view.setUint16(22, numChannels, true)
    view.setUint32(24, sampleRate, true)
    view.setUint32(28, sampleRate * numChannels * 2, true)
    view.setUint16(32, numChannels * 2, true)
    view.setUint16(34, 16, true)
    // data chunk
    writeString(view, 36, 'data')
    view.setUint32(40, buffer.length * numChannels * 2, true)
    // Write PCM samples
    let offset = 44
    for (let i = 0; i < buffer.length; i++) {
      for (let ch = 0; ch < numChannels; ch++) {
        let sample = buffer.getChannelData(ch)[i]
        sample = Math.max(-1, Math.min(1, sample))
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true)
        offset += 2
      }
    }
    return new Blob([arrayBuffer], { type: 'audio/wav' })
  }

  function writeString(view: DataView, offset: number, str: string) {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i))
    }
  }

  return {
    isProcessing,
    progress,
    error,
    separate
  }
}
