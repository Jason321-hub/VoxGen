// Utility to convert raw PCM data to a WAV Blob
export const pcmToWav = (pcmData: Float32Array, sampleRate: number = 24000): Blob => {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmData.length * (bitsPerSample / 8);
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  // RIFF chunk descriptor
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, 'WAVE');

  // fmt sub-chunk
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // Subchunk1Size (16 for PCM)
  view.setUint16(20, 1, true); // AudioFormat (1 for PCM)
  view.setUint16(22, numChannels, true); // NumChannels
  view.setUint32(24, sampleRate, true); // SampleRate
  view.setUint32(28, byteRate, true); // ByteRate
  view.setUint16(32, blockAlign, true); // BlockAlign
  view.setUint16(34, bitsPerSample, true); // BitsPerSample

  // data sub-chunk
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  // Write PCM samples
  let offset = 44;
  for (let i = 0; i < pcmData.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, pcmData[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }

  return new Blob([view], { type: 'audio/wav' });
};

const writeString = (view: DataView, offset: number, string: string) => {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
};

// Base64 decoding
export const base64ToFloat32Array = (base64: string): Float32Array => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  
  // Convert Int16 (raw PCM from Gemini) to Float32 for Web Audio API or processing
  // Gemini returns 16-bit PCM little-endian
  const dataInt16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(dataInt16.length);
  
  for (let i = 0; i < dataInt16.length; i++) {
    float32[i] = dataInt16[i] / 32768.0;
  }
  
  return float32;
};

// --- AUDIO MIXING ---

interface MixOptions {
  speechPCM: Float32Array;
  speechSampleRate?: number;
  bgFiles: File[];
  bgVolume: number;
  loopBackground: boolean;
  customDuration: number; // seconds. 0 = match speech
}

export const mixAudio = async ({
  speechPCM,
  speechSampleRate = 24000,
  bgFiles,
  bgVolume,
  loopBackground,
  customDuration
}: MixOptions): Promise<Blob> => {
  // If no background files and no custom duration needed (and standard rate), just return speech WAV
  if (bgFiles.length === 0 && customDuration === 0) {
    return pcmToWav(speechPCM, speechSampleRate);
  }

  // 1. Setup Audio Context
  const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  
  // 2. Decode Speech PCM to AudioBuffer
  const speechBuffer = audioCtx.createBuffer(1, speechPCM.length, speechSampleRate);
  speechBuffer.getChannelData(0).set(speechPCM);

  // 3. Decode Background Files
  const bgBuffers: AudioBuffer[] = [];
  for (const file of bgFiles) {
    const arrayBuffer = await file.arrayBuffer();
    // DecodeAudioData requires a fresh buffer copy usually, but here arrayBuffer is fresh
    const decoded = await audioCtx.decodeAudioData(arrayBuffer);
    bgBuffers.push(decoded);
  }

  // 4. Determine Output Duration
  let outputDuration = speechBuffer.duration;
  if (customDuration > 0) {
    outputDuration = customDuration;
  }

  // 5. Create Offline Context for Rendering
  // Use 44.1kHz for better quality mixing if music is involved
  const renderRate = bgFiles.length > 0 ? 44100 : speechSampleRate;
  const offlineCtx = new OfflineAudioContext(2, renderRate * outputDuration, renderRate);

  // 6. Schedule Speech
  // If custom duration is shorter than speech, speech gets cut.
  const speechSource = offlineCtx.createBufferSource();
  speechSource.buffer = speechBuffer;
  speechSource.connect(offlineCtx.destination);
  speechSource.start(0);

  // 7. Schedule Background Music
  if (bgBuffers.length > 0) {
    const bgGain = offlineCtx.createGain();
    bgGain.gain.value = bgVolume;
    bgGain.connect(offlineCtx.destination);

    let currentTime = 0;
    
    // Strategy: Chain files. If loop is on, keep chaining until duration is met.
    // If loop is off, just play once.
    
    const playList = [...bgBuffers];
    let index = 0;

    // Safety break to prevent infinite loops if duration is huge
    let iterations = 0;
    const maxIterations = 1000; 

    while (currentTime < outputDuration && iterations < maxIterations) {
      const buffer = playList[index % playList.length];
      
      const source = offlineCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(bgGain);
      source.start(currentTime);
      
      currentTime += buffer.duration;
      
      if (!loopBackground && index >= playList.length - 1) {
        break; // Stop if we played all files and loop is off
      }
      
      index++;
      iterations++;
    }

    // Fade out music if it exceeds duration (aesthetic touch)
    if (currentTime > outputDuration) {
       bgGain.gain.setValueAtTime(bgVolume, outputDuration - 2);
       bgGain.gain.linearRampToValueAtTime(0, outputDuration);
    }
  }

  // 8. Render
  const renderedBuffer = await offlineCtx.startRendering();

  // 9. Convert Rendered Buffer to WAV (Interleaved)
  return audioBufferToWav(renderedBuffer);
};


// Helper: Convert AudioBuffer to WAV Blob
const audioBufferToWav = (buffer: AudioBuffer): Blob => {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1; // PCM
  const bitDepth = 16;
  
  const length = buffer.length * numChannels * 2;
  const outputBuffer = new ArrayBuffer(44 + length);
  const view = new DataView(outputBuffer);
  
  // Write WAV Header
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + length, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, format, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, bitDepth, true);
  writeString(view, 36, 'data');
  view.setUint32(40, length, true);
  
  // Interleave and write data
  const channels = [];
  for (let i = 0; i < numChannels; i++) {
    channels.push(buffer.getChannelData(i));
  }
  
  let offset = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let channel = 0; channel < numChannels; channel++) {
      const sample = Math.max(-1, Math.min(1, channels[channel][i]));
      // Convert float to 16-bit PCM
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
      offset += 2;
    }
  }
  
  return new Blob([view], { type: 'audio/wav' });
};