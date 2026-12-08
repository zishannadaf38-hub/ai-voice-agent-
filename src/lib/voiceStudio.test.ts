import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEffectiveSpeechStyle,
  cleanTimestampedScript,
  estimateSpeechDurationSeconds,
  formatDuration,
  getLanguageOption,
  getTrendingVoicePreset,
  getTrendingVoicesByGender,
  getVoicePersona,
  getVoicesByGender,
  insertCueAtCursor,
  parseDialogueLines,
  parseWavDurationSeconds,
  selectTtsModel,
  TRENDING_REEL_VOICES,
  validateSpeechRequest,
  VOICE_LANGUAGES,
} from './voiceStudio';

test('validateSpeechRequest rejects empty script', () => {
  const result = validateSpeechRequest({
    mode: 'single',
    script: '   ',
    singleVoice: 'Kore',
    singleStyle: '',
  });
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.match(result.error, /enter a script/i);
  }
});

test('validateSpeechRequest rejects identical speaker names in dual mode', () => {
  const result = validateSpeechRequest({
    mode: 'dual',
    script: 'Alex: Hello there',
    singleVoice: 'Kore',
    singleStyle: '',
    speakerA: { name: 'Alex', voice: 'Puck', style: 'Host' },
    speakerB: { name: 'alex', voice: 'Kore', style: 'Co-host' },
  });
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.match(result.error, /distinct names/i);
  }
});

test('selectTtsModel routes single standard vs expressive & dual speaker', () => {
  assert.equal(
    selectTtsModel({ mode: 'single', engine: 'standard', script: 'Hello world.' }),
    'gemini-3.8-flash-lite-tts',
  );
  assert.equal(
    selectTtsModel({ mode: 'single', engine: 'auto', script: 'Wait <laugh> really?' }),
    'gemini-3.8-flash-tts',
  );
  assert.equal(
    selectTtsModel({ mode: 'single', engine: 'expressive', script: 'Plain line.' }),
    'gemini-3.8-flash-tts',
  );
  assert.equal(
    selectTtsModel({ mode: 'dual', engine: 'standard', script: 'Alex: Hi\nSam: Hey' }),
    'gemini-3.8-flash-tts',
  );
});

test('parseDialogueLines maps named prefixes and falls back to alternating turns', () => {
  const turns = parseDialogueLines(
    'Alex: Welcome back!\nSam: Glad to be here |yeah|.\nAnd let us begin.',
    { name: 'Alex', voice: 'Puck', style: 'Upbeat' },
    { name: 'Sam', voice: 'Kore', style: 'Curious' },
  );
  assert.equal(turns.length, 3);
  assert.equal(turns[0].speaker, 'Alex');
  assert.equal(turns[0].text, 'Alex: Welcome back!');
  assert.equal(turns[1].speaker, 'Sam');
  assert.equal(turns[1].text, 'Sam: Glad to be here |yeah|.');
  assert.equal(turns[2].speaker, 'Alex');
  assert.equal(turns[2].text, 'Alex: And let us begin.');
});

test('insertCueAtCursor inserts cue with clean spacing', () => {
  const { nextText, nextCursor } = insertCueAtCursor('Hello world', '<breath>', 5, 5);
  assert.equal(nextText, 'Hello <breath> world');
  assert.equal(nextCursor, 'Hello <breath>'.length);
});

test('formatDuration and estimateSpeechDurationSeconds format predictably', () => {
  assert.equal(formatDuration(0), '0:00');
  assert.equal(formatDuration(65), '1:05');
  assert.equal(estimateSpeechDurationSeconds(''), 0);
  assert.ok(estimateSpeechDurationSeconds('One two three four five six seven') >= 1);
});

test('parseWavDurationSeconds computes exact duration from RIFF header', () => {
  // 24kHz, 16-bit mono = 48000 bytes/sec -> 2 seconds = 96000 data bytes
  const buf = new Uint8Array(44 + 96000);
  const view = new DataView(buf.buffer);
  // "RIFF"
  buf.set([0x52, 0x49, 0x46, 0x46], 0);
  view.setUint32(4, 36 + 96000, true);
  // "WAVE"
  buf.set([0x57, 0x41, 0x56, 0x45], 8);
  // "fmt "
  buf.set([0x66, 0x6d, 0x74, 0x20], 12);
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, 24000, true); // Sample rate
  view.setUint32(28, 48000, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample
  // "data"
  buf.set([0x64, 0x61, 0x74, 0x61], 36);
  view.setUint32(40, 96000, true);

  assert.equal(parseWavDurationSeconds(buf), 2);
});

test('cleanTimestampedScript strips bracket timestamps, headers, and formats uppercase lines', () => {
  const raw = [
    'DAY ONE - FULL STORY - HINGLISH VOICE SCRIPT (male, slow, suspense delivery)',
    'Neeche ka text exactly video ke captions jaisa hai.',
    '',
    '[0:00.0 - 0:00.9]  PEHLA DIN.',
    '[0:00.9 - 0:04.7]  SIREN BAJA, AUR SAB BOLE, BAS EK DRILL HAI.',
    '[0:12.4 - 0:16.0]  MAINE DARWAZA BAND KIYA. PHIR CHAIN LAGAYI.',
  ].join('\n');

  const cleaned = cleanTimestampedScript(raw);
  assert.equal(
    cleaned,
    [
      'Pehla din.',
      'Siren baja, aur sab bole, bas ek drill hai.',
      'Maine darwaza band kiya. Phir chain lagayi.',
    ].join('\n'),
  );
});

test('VOICE_LANGUAGES includes Urdu (RTL), Hindi, and Indian regional languages', () => {
  const ids = VOICE_LANGUAGES.map((l) => l.id);
  for (const required of ['urdu', 'hindi', 'hinglish', 'bengali', 'tamil', 'telugu', 'marathi', 'gujarati', 'kannada', 'malayalam', 'punjabi']) {
    assert.ok(ids.includes(required as typeof ids[number]), `Missing language ${required}`);
  }
  assert.equal(getLanguageOption('urdu').direction, 'rtl');
  assert.equal(getLanguageOption('hindi').direction, 'ltr');
});

test('buildEffectiveSpeechStyle merges language cue without duplicating language name', () => {
  const urduDefault = buildEffectiveSpeechStyle('', 'urdu');
  assert.match(urduDefault, /Urdu/i);

  const hindiCombined = buildEffectiveSpeechStyle('Deep baritone narrator', 'hindi');
  assert.match(hindiCombined, /Hindi/i);
  assert.match(hindiCombined, /Deep baritone narrator/);

  const alreadyMentioned = buildEffectiveSpeechStyle('Calm Urdu storyteller', 'urdu');
  assert.equal(alreadyMentioned, 'Calm Urdu storyteller');
});

test('getVoicesByGender filters male, female, and all studio voices accurately', () => {
  const all = getVoicesByGender('all');
  const males = getVoicesByGender('male');
  const females = getVoicesByGender('female');

  assert.equal(all.length, 5);
  assert.equal(males.length, 3);
  assert.equal(females.length, 2);
  assert.ok(males.every((v) => v.gender === 'male'));
  assert.ok(females.every((v) => v.gender === 'female'));
  assert.equal(getVoicePersona('Charon').gender, 'male');
  assert.equal(getVoicePersona('Kore').gender, 'female');
});

test('getTrendingVoicesByGender returns male and female viral Reel presets', () => {
  const all = getTrendingVoicesByGender('all');
  const males = getTrendingVoicesByGender('male');
  const females = getTrendingVoicesByGender('female');

  assert.equal(all.length, TRENDING_REEL_VOICES.length);
  assert.equal(males.length, 3);
  assert.equal(females.length, 2);
  assert.ok(males.every((v) => v.gender === 'male'));
  assert.ok(females.every((v) => v.gender === 'female'));
  assert.equal(getTrendingVoicePreset('dark-mystery-reel').baseVoice, 'Fenrir');
  assert.equal(getTrendingVoicePreset('nonexistent').id, TRENDING_REEL_VOICES[0].id);
});
