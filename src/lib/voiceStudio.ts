export type PrebuiltVoiceName = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';

export type GenerationMode = 'single' | 'dual';
export type TtsEngineChoice = 'auto' | 'standard' | 'expressive';
export type TtsModelId = 'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts';

export interface VoicePersona {
  id: PrebuiltVoiceName;
  name: PrebuiltVoiceName;
  register: string;
  character: string;
  bestFor: string;
}

export interface VocalCue {
  token: string;
  label: string;
  description: string;
  category: 'burst' | 'backchannel';
}

export interface SpeakerConfig {
  name: string;
  voice: PrebuiltVoiceName;
  style: string;
}

export interface SpeechGenerationInput {
  mode: GenerationMode;
  engine?: TtsEngineChoice;
  script: string;
  singleVoice: PrebuiltVoiceName;
  singleStyle: string;
  speakerA: SpeakerConfig;
  speakerB: SpeakerConfig;
}

export interface ParsedDialogueTurn {
  speaker: string;
  text: string;
  style: string;
}

export interface SamplePreset {
  id: string;
  title: string;
  mode: GenerationMode;
  engine: TtsEngineChoice;
  summary: string;
  singleVoice: PrebuiltVoiceName;
  singleStyle: string;
  speakerA: SpeakerConfig;
  speakerB: SpeakerConfig;
  script: string;
}

export const VOICE_PERSONAS: VoicePersona[] = [
  {
    id: 'Kore',
    name: 'Kore',
    register: 'Warm mezzo-alto',
    character: 'Clear, poised, articulate',
    bestFor: 'Narration, product walkthroughs, podcast co-hosting',
  },
  {
    id: 'Puck',
    name: 'Puck',
    register: 'Bright tenor',
    character: 'Upbeat, agile, conversational',
    bestFor: 'Podcast hosting, lively explainers, dialogue leads',
  },
  {
    id: 'Charon',
    name: 'Charon',
    register: 'Deep baritone',
    character: 'Measured, grounded, authoritative',
    bestFor: 'Documentaries, announcements, calm briefings',
  },
  {
    id: 'Fenrir',
    name: 'Fenrir',
    register: 'Rich low-mid',
    character: 'Expressive, resonant, dramatic',
    bestFor: 'Audio fiction, trailers, character voice design',
  },
  {
    id: 'Zephyr',
    name: 'Zephyr',
    register: 'Light soprano',
    character: 'Airy, gentle, reassuring',
    bestFor: 'Guided meditation, accessibility readers, warm assistants',
  },
];

export const VALID_VOICE_NAMES = new Set<PrebuiltVoiceName>(
  VOICE_PERSONAS.map((v) => v.id),
);

export const VOCAL_CUES: VocalCue[] = [
  {
    token: '<breath>',
    label: 'Breath',
    description: 'Natural inhale pause before a phrase',
    category: 'burst',
  },
  {
    token: '<laugh>',
    label: 'Laugh',
    description: 'Light, natural chuckle or laugh',
    category: 'burst',
  },
  {
    token: '<gasp>',
    label: 'Gasp',
    description: 'Sudden intake of breath for surprise',
    category: 'burst',
  },
  {
    token: '|mhm|',
    label: 'Mhm',
    description: 'Subtle conversational backchannel agreement',
    category: 'backchannel',
  },
  {
    token: '|yeah|',
    label: 'Yeah',
    description: 'Quick spoken affirmation in dialogue',
    category: 'backchannel',
  },
];

export const STYLE_SUGGESTIONS: string[] = [
  'Deep, iconic baritone thriller narrator, slow suspenseful Hinglish pacing with dramatic pauses',
  'Intense cinematic trailer voice, resonant low-mid, deliberate tension',
  'Warm, unhurried documentary narrator',
  'Crisp broadcast news anchor',
  'Calm, reassuring customer guide',
];

export const HINGLISH_DAY_ONE_SCRIPT = [
  'Pehla din.',
  'Siren baja, aur sab bole, bas ek drill hai.',
  'Phir news channel par sirf static reh gaya.',
  'Neeche gali mein, kuch pair ghaseet-ta hua chal raha hai.',
  'Maine darwaza band kiya. Phir chain lagayi.',
  'Phir poora sofa darwaze ke aage kheench diya.',
  'Niyam ek: khamoshi par kabhi bharosa mat karo.',
  'Suraj dhalte hi shehar soya nahi hai. Wo sun raha hai.',
  'Pehla din, aur main abhi bhi yahan hoon.',
  '<breath> Doosra din.',
  'Kitchen mein bas ek tin bacha hai.',
  'Paani bhi aadha glass.',
  'Bhookh, darr se zyada tez hai.',
  'Phir radio par ek aawaaz aayi.',
  'Chhat par rescue helicopter. Subah chhe baje.',
  'Bas tab tak zinda rehna hai.',
  '<breath> Teesra din.',
  'Seedhiyon tak ka raasta, bas pachaas kadam.',
  'Har kadam par dil zor se dhadakta hai.',
  'Ek nazar mili, aur main andar bhaag gaya.',
  'Chhat par thandi hawa thi.',
  'Pehli baar, sheher ko roshni mein dekha.',
  'Phir door se rotor ki aawaaz aayi.',
  'Maine flare jala diya.',
  'Helicopter mere upar tha, rassi neeche aayi.',
  'Teen din. Teen nishaan.',
  'Aur main abhi bhi yahan hoon. <breath> Zinda.',
].join('\n');

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'hinglish-day-one',
    title: 'Day One (Hinglish Male)',
    mode: 'single',
    engine: 'expressive',
    summary: 'Slow, suspenseful Hinglish survival narration in a deep baritone male voice.',
    singleVoice: 'Charon',
    singleStyle:
      'Deep, iconic baritone male thriller narrator, slow suspenseful Hinglish pacing, dramatic pauses, grounded Hindi-English pronunciation',
    speakerA: { name: 'Alex', voice: 'Puck', style: 'Enthusiastic podcast host' },
    speakerB: { name: 'Sam', voice: 'Kore', style: 'Curious, articulate co-host' },
    script: HINGLISH_DAY_ONE_SCRIPT,
  },
  {
    id: 'documentary-intro',
    title: 'Documentary Opening',
    mode: 'single',
    engine: 'expressive',
    summary: 'Poised single-speaker narration with a subtle breath pause.',
    singleVoice: 'Charon',
    singleStyle: 'Warm, unhurried documentary narrator with subtle room presence',
    speakerA: { name: 'Alex', voice: 'Puck', style: 'Enthusiastic podcast host' },
    speakerB: { name: 'Sam', voice: 'Kore', style: 'Curious, articulate co-host' },
    script:
      'Before sunrise reaches the ridge, <breath> the weather station already records its first shift in pressure—two millibars over forty minutes, enough to redraw the coast by noon.',
  },
  {
    id: 'product-brief',
    title: 'Product Briefing',
    mode: 'single',
    engine: 'standard',
    summary: 'Clean, high-clarity announcement ready for product tours.',
    singleVoice: 'Kore',
    singleStyle: 'Clear, professional product presenter',
    speakerA: { name: 'Alex', voice: 'Puck', style: 'Enthusiastic podcast host' },
    speakerB: { name: 'Sam', voice: 'Kore', style: 'Curious, articulate co-host' },
    script:
      'Welcome to your morning digest. Three engineering updates shipped overnight, build times dropped by eighteen percent, and the new voice pipeline is live across every region.',
  },
  {
    id: 'podcast-dialogue',
    title: 'Two-Host Podcast',
    mode: 'dual',
    engine: 'expressive',
    summary: 'Dual-speaker banter using natural backchanneling and laughter.',
    singleVoice: 'Kore',
    singleStyle: 'Clear, professional presenter',
    speakerA: {
      name: 'Alex',
      voice: 'Puck',
      style: 'Enthusiastic, bright podcast host',
    },
    speakerB: {
      name: 'Sam',
      voice: 'Kore',
      style: 'Curious, articulate co-host',
    },
    script: [
      'Alex: Welcome back! <breath> Today we are testing real-time voice design straight from a script.',
      'Sam: That is right, |yeah| and honestly the timing between speakers feels surprisingly natural.',
      'Alex: Wait until you hear what happens when someone drops a cue mid-sentence. <laugh>',
      'Sam: |mhm| Keep going—show everyone how clean the turnaround is.',
    ].join('\n'),
  },
];

const TIMESTAMP_PREFIX_RE = /^\s*\[\s*\d{1,2}:\d{2}(?:\.\d+)?\s*-\s*\d{1,2}:\d{2}(?:\.\d+)?\s*\]\s*/;
const SRT_TIMECODE_RE = /^\s*\d{1,2}:\d{2}:\d{2}[,.]\d{3}\s*-->\s*\d{1,2}:\d{2}:\d{2}[,.]\d{3}\s*$/;

function toSentenceCasePreservingCues(line: string): string {
  const lettersOnly = line.replace(/[^a-zA-Z]/g, '');
  if (!lettersOnly) return line;
  const isAllUpper = lettersOnly === lettersOnly.toUpperCase();
  if (!isAllUpper) return line;

  // Preserve <cue> and |backchannel| tokens while lowercasing uppercase caption prose
  const tokens = line.split(/(<[^>]+>|\|[^|]+\|)/g);
  let seenSentenceStart = true;

  return tokens
    .map((token) => {
      if (token.startsWith('<') || token.startsWith('|')) {
        return token.toLowerCase();
      }
      let out = '';
      for (let i = 0; i < token.length; i++) {
        const ch = token[i];
        if (/[A-Za-z]/.test(ch)) {
          out += seenSentenceStart ? ch.toUpperCase() : ch.toLowerCase();
          seenSentenceStart = false;
        } else {
          out += ch;
          if (ch === '.' || ch === '!' || ch === '?') {
            seenSentenceStart = true;
          }
        }
      }
      return out;
    })
    .join('');
}

/**
 * Strips video caption timestamps (e.g. `[0:00.0 - 0:00.9]`) and caption header
 * instructions, converting shouting ALL-CAPS lines into natural sentence case.
 */
export function cleanTimestampedScript(rawText: string): string {
  const rawLines = rawText.split(/\r?\n/);
  const hasAnyTimestamp = rawLines.some(
    (l) => TIMESTAMP_PREFIX_RE.test(l) || SRT_TIMECODE_RE.test(l),
  );

  const cleanedLines: string[] = [];

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    if (SRT_TIMECODE_RE.test(trimmed)) continue;
    if (hasAnyTimestamp && /^\d+$/.test(trimmed)) continue;

    if (hasAnyTimestamp && !TIMESTAMP_PREFIX_RE.test(trimmed)) {
      if (
        /voice script/i.test(trimmed) ||
        /neeche ka text/i.test(trimmed) ||
        /video ke captions/i.test(trimmed)
      ) {
        continue;
      }
    }

    const stripped = trimmed.replace(TIMESTAMP_PREFIX_RE, '').trim();
    if (!stripped) continue;

    cleanedLines.push(toSentenceCasePreservingCues(stripped));
  }

  return cleanedLines.join('\n');
}

const EXPRESSIVE_CUE_PATTERN = /<(breath|laugh|gasp)>|\|(mhm|yeah)\|/i;
const MAX_SCRIPT_CHARS = 4000;
const MAX_STYLE_CHARS = 240;
const MAX_SPEAKER_NAME_CHARS = 40;

export function selectTtsModel(input: {
  mode: GenerationMode;
  engine?: TtsEngineChoice;
  script: string;
  singleStyle?: string;
}): TtsModelId {
  if (input.mode === 'dual') {
    return 'gemini-3.8-flash-tts';
  }
  if (input.engine === 'expressive') {
    return 'gemini-3.8-flash-tts';
  }
  if (EXPRESSIVE_CUE_PATTERN.test(input.script)) {
    return 'gemini-3.8-flash-tts';
  }
  if (input.engine === 'standard') {
    return 'gemini-3.8-flash-lite-tts';
  }
  return 'gemini-3.8-flash-lite-tts';
}

export function parseDialogueLines(
  script: string,
  speakerA: SpeakerConfig,
  speakerB: SpeakerConfig,
): ParsedDialogueTurn[] {
  const lines = script
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const nameA = speakerA.name.trim() || 'Speaker 1';
  const nameB = speakerB.name.trim() || 'Speaker 2';
  const lowerA = nameA.toLowerCase();
  const lowerB = nameB.toLowerCase();

  const turns: ParsedDialogueTurn[] = [];
  let alternatingIndex = 0;

  for (const line of lines) {
    const colonIdx = line.indexOf(':');
    if (colonIdx > 0 && colonIdx <= 40) {
      const prefix = line.slice(0, colonIdx).trim();
      const body = line.slice(colonIdx + 1).trim();
      const prefixLower = prefix.toLowerCase();

      if (prefixLower === lowerA) {
        if (body) {
          turns.push({
            speaker: nameA,
            text: `${nameA}: ${body}`,
            style: speakerA.style.trim(),
          });
        }
        continue;
      }
      if (prefixLower === lowerB) {
        if (body) {
          turns.push({
            speaker: nameB,
            text: `${nameB}: ${body}`,
            style: speakerB.style.trim(),
          });
        }
        continue;
      }
    }

    const active = alternatingIndex % 2 === 0 ? speakerA : speakerB;
    const activeName = active.name.trim() || (alternatingIndex % 2 === 0 ? nameA : nameB);
    turns.push({
      speaker: activeName,
      text: `${activeName}: ${line}`,
      style: active.style.trim(),
    });
    alternatingIndex += 1;
  }

  return turns;
}

export function validateSpeechRequest(
  raw: Partial<SpeechGenerationInput>,
): { ok: true; normalized: SpeechGenerationInput } | { ok: false; error: string } {
  const mode: GenerationMode = raw.mode === 'dual' ? 'dual' : 'single';
  const engine: TtsEngineChoice =
    raw.engine === 'expressive' || raw.engine === 'standard' ? raw.engine : 'auto';
  const script = typeof raw.script === 'string' ? raw.script.trim() : '';

  if (!script) {
    return { ok: false, error: 'Enter a script to generate speech.' };
  }
  if (script.length > MAX_SCRIPT_CHARS) {
    return {
      ok: false,
      error: `Script exceeds the ${MAX_SCRIPT_CHARS.toLocaleString()} character limit.`,
    };
  }

  const singleVoice: PrebuiltVoiceName = VALID_VOICE_NAMES.has(
    raw.singleVoice as PrebuiltVoiceName,
  )
    ? (raw.singleVoice as PrebuiltVoiceName)
    : 'Kore';

  const singleStyle =
    typeof raw.singleStyle === 'string'
      ? raw.singleStyle.trim().slice(0, MAX_STYLE_CHARS)
      : '';

  const speakerAName = (raw.speakerA?.name ?? 'Alex').trim().slice(0, MAX_SPEAKER_NAME_CHARS);
  const speakerBName = (raw.speakerB?.name ?? 'Sam').trim().slice(0, MAX_SPEAKER_NAME_CHARS);

  const speakerAVoice: PrebuiltVoiceName = VALID_VOICE_NAMES.has(
    raw.speakerA?.voice as PrebuiltVoiceName,
  )
    ? (raw.speakerA!.voice as PrebuiltVoiceName)
    : 'Puck';

  const speakerBVoice: PrebuiltVoiceName = VALID_VOICE_NAMES.has(
    raw.speakerB?.voice as PrebuiltVoiceName,
  )
    ? (raw.speakerB!.voice as PrebuiltVoiceName)
    : 'Kore';

  const speakerAStyle = (raw.speakerA?.style ?? '').trim().slice(0, MAX_STYLE_CHARS);
  const speakerBStyle = (raw.speakerB?.style ?? '').trim().slice(0, MAX_STYLE_CHARS);

  if (mode === 'dual') {
    if (!speakerAName || !speakerBName) {
      return {
        ok: false,
        error: 'Provide names for both Speaker 1 and Speaker 2 in dialogue mode.',
      };
    }
    if (speakerAName.toLowerCase() === speakerBName.toLowerCase()) {
      return {
        ok: false,
        error: 'Speaker 1 and Speaker 2 must have distinct names.',
      };
    }
    const turns = parseDialogueLines(
      script,
      { name: speakerAName, voice: speakerAVoice, style: speakerAStyle },
      { name: speakerBName, voice: speakerBVoice, style: speakerBStyle },
    );
    if (turns.length === 0) {
      return { ok: false, error: 'Add at least one spoken line for the dialogue.' };
    }
  }

  return {
    ok: true,
    normalized: {
      mode,
      engine,
      script,
      singleVoice,
      singleStyle,
      speakerA: { name: speakerAName || 'Alex', voice: speakerAVoice, style: speakerAStyle },
      speakerB: { name: speakerBName || 'Sam', voice: speakerBVoice, style: speakerBStyle },
    },
  };
}

export function insertCueAtCursor(
  text: string,
  cue: string,
  selectionStart: number,
  selectionEnd: number,
): { nextText: string; nextCursor: number } {
  const safeStart = Math.max(0, Math.min(selectionStart, text.length));
  const safeEnd = Math.max(safeStart, Math.min(selectionEnd, text.length));

  const before = text.slice(0, safeStart);
  const after = text.slice(safeEnd);

  const needsLeadingSpace = before.length > 0 && !/\s$/.test(before);
  const needsTrailingSpace = after.length > 0 && !/^\s/.test(after);

  const inserted = `${needsLeadingSpace ? ' ' : ''}${cue}${needsTrailingSpace ? ' ' : ''}`;
  const nextText = `${before}${inserted}${after}`;
  const nextCursor = before.length + inserted.length;

  return { nextText, nextCursor };
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const rounded = Math.round(seconds);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function estimateSpeechDurationSeconds(script: string): number {
  const cleaned = script
    .replace(/<[^>]+>/g, ' ')
    .replace(/\|[^|]+\|/g, ' ')
    .trim();
  if (!cleaned) return 0;
  const words = cleaned.split(/\s+/).filter(Boolean).length;
  // ~145 words per minute average spoken cadence
  return Math.max(1, Math.round((words / 145) * 60));
}

export function parseWavDurationSeconds(bytes: Uint8Array): number {
  if (bytes.length < 44) return 0;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // Check RIFF & WAVE headers
  const isRiff =
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
  const isWave =
    bytes[8] === 0x57 && bytes[9] === 0x41 && bytes[10] === 0x56 && bytes[11] === 0x45;

  if (!isRiff || !isWave) {
    // Fallback for 24kHz mono 16-bit PCM
    return bytes.length / (24000 * 2);
  }

  let byteRate = view.getUint32(28, true);
  let dataSize = bytes.length - 44;

  // Walk RIFF subchunks to find exact fmt byteRate & data chunk size
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const chunkId = String.fromCharCode(
      bytes[offset],
      bytes[offset + 1],
      bytes[offset + 2],
      bytes[offset + 3],
    );
    const chunkSize = view.getUint32(offset + 4, true);
    if (chunkId === 'fmt ' && offset + 24 <= bytes.length) {
      byteRate = view.getUint32(offset + 16, true);
    } else if (chunkId === 'data') {
      dataSize = chunkSize;
      break;
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }

  if (byteRate <= 0) return 0;
  return dataSize / byteRate;
}
