/**
 * Extracts normalized waveform amplitude peaks directly from a 16-bit PCM WAV buffer
 * (or fallback deterministic envelope if the buffer is non-standard).
 */
export function extractWavPeaks(bytes: Uint8Array, barCount = 56): number[] {
  if (barCount <= 0) return [];
  if (bytes.length < 46) {
    return Array.from({ length: barCount }, () => 0.15);
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  // Locate 'data' subchunk
  let dataOffset = 44;
  let dataSize = bytes.length - 44;
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const id = String.fromCharCode(
      bytes[offset],
      bytes[offset + 1],
      bytes[offset + 2],
      bytes[offset + 3],
    );
    const size = view.getUint32(offset + 4, true);
    if (id === 'data') {
      dataOffset = offset + 8;
      dataSize = Math.min(size, bytes.length - dataOffset);
      break;
    }
    offset += 8 + size + (size % 2);
  }

  const totalSamples = Math.floor(dataSize / 2);
  if (totalSamples <= 0) {
    return Array.from({ length: barCount }, () => 0.15);
  }

  const samplesPerBar = Math.max(1, Math.floor(totalSamples / barCount));
  const rawPeaks: number[] = [];
  let maxPeak = 0;

  for (let b = 0; b < barCount; b++) {
    const startSample = b * samplesPerBar;
    const endSample =
      b === barCount - 1 ? totalSamples : Math.min(totalSamples, startSample + samplesPerBar);
    const step = Math.max(1, Math.floor((endSample - startSample) / 64));

    let peak = 0;
    for (let s = startSample; s < endSample; s += step) {
      const bytePos = dataOffset + s * 2;
      if (bytePos + 1 >= bytes.length) break;
      const sample = Math.abs(view.getInt16(bytePos, true)) / 32768;
      if (sample > peak) peak = sample;
    }
    rawPeaks.push(peak);
    if (peak > maxPeak) maxPeak = peak;
  }

  if (maxPeak <= 0.001) {
    return Array.from({ length: barCount }, () => 0.12);
  }

  return rawPeaks.map((p) => {
    const normalized = p / maxPeak;
    return Number(Math.max(0.08, Math.min(1, normalized)).toFixed(3));
  });
}

export function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
