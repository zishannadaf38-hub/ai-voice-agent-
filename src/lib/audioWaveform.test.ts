import test from 'node:test';
import assert from 'node:assert/strict';
import { extractWavPeaks, formatBytes } from './audioWaveform';

test('extractWavPeaks returns normalized peaks for valid 16-bit PCM WAV', () => {
  const sampleCount = 200;
  const dataSize = sampleCount * 2;
  const buf = new Uint8Array(44 + dataSize);
  const view = new DataView(buf.buffer);

  buf.set([0x52, 0x49, 0x46, 0x46], 0);
  view.setUint32(4, 36 + dataSize, true);
  buf.set([0x57, 0x41, 0x56, 0x45], 8);
  buf.set([0x66, 0x6d, 0x74, 0x20], 12);
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, 24000, true);
  view.setUint32(28, 48000, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  buf.set([0x64, 0x61, 0x74, 0x61], 36);
  view.setUint32(40, dataSize, true);

  for (let i = 0; i < sampleCount; i++) {
    const val = i < 100 ? 8000 : 24000;
    view.setInt16(44 + i * 2, val, true);
  }

  const peaks = extractWavPeaks(buf, 10);
  assert.equal(peaks.length, 10);
  assert.ok(peaks[0] < peaks[9]);
  assert.equal(peaks[9], 1);
});

test('formatBytes formats KB and MB cleanly', () => {
  assert.equal(formatBytes(0), '0 KB');
  assert.equal(formatBytes(48000), '47 KB');
  assert.equal(formatBytes(1024 * 1024 * 1.5), '1.50 MB');
});
