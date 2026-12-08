export type PrebuiltVoiceName = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';

export type GenerationMode = 'single' | 'dual';
export type TtsEngineChoice = 'auto' | 'standard' | 'expressive';
export type TtsModelId = 'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts';

export type VoiceLanguageId =
  | 'hinglish'
  | 'hindi'
  | 'urdu'
  | 'bengali'
  | 'tamil'
  | 'telugu'
  | 'marathi'
  | 'gujarati'
  | 'kannada'
  | 'malayalam'
  | 'punjabi'
  | 'english';

export interface VoiceLanguageOption {
  id: VoiceLanguageId;
  label: string;
  nativeLabel: string;
  direction: 'ltr' | 'rtl';
  pronunciationCue: string;
  sampleScript: string;
  sampleStyle: string;
}

export type VoiceGender = 'male' | 'female';
export type VoiceGenderFilter = 'all' | VoiceGender;
export type VoiceBankTab = 'studio' | 'trending';

export interface VoicePersona {
  id: PrebuiltVoiceName;
  name: PrebuiltVoiceName;
  gender: VoiceGender;
  register: string;
  character: string;
  bestFor: string;
}

export interface TrendingVoicePreset {
  id: string;
  title: string;
  gender: VoiceGender;
  baseVoice: PrebuiltVoiceName;
  toneLabel: string;
  bestFor: string;
  stylePrompt: string;
  sampleLanguage: VoiceLanguageId;
  sampleScript: string;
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
  language?: VoiceLanguageId;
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
  language: VoiceLanguageId;
  summary: string;
  singleVoice: PrebuiltVoiceName;
  singleStyle: string;
  speakerA: SpeakerConfig;
  speakerB: SpeakerConfig;
  script: string;
}

export const VOICE_LANGUAGES: VoiceLanguageOption[] = [
  {
    id: 'hinglish',
    label: 'Hinglish',
    nativeLabel: 'Hindi-English (Roman)',
    direction: 'ltr',
    pronunciationCue: 'Natural Indian Hinglish pronunciation and cadence',
    sampleScript:
      'Pehla din. Siren baja, aur sab bole, bas ek drill hai. <breath> Phir news channel par sirf static reh gaya.',
    sampleStyle: 'Deep, iconic baritone male thriller narrator, slow suspenseful Hinglish pacing',
  },
  {
    id: 'hindi',
    label: 'Hindi',
    nativeLabel: 'हिन्दी',
    direction: 'ltr',
    pronunciationCue: 'Clear native Hindi (Devanagari) pronunciation and natural intonation',
    sampleScript:
      'पहला दिन। सायरन बजा, और सब बोले, बस एक ड्रिल है। <breath> फिर न्यूज़ चैनल पर सिर्फ़ सन्नाटा रह गया। शहर सोया नहीं है, वो सुन रहा है।',
    sampleStyle: 'Deep, grounded male Hindi narrator with measured suspenseful pauses',
  },
  {
    id: 'urdu',
    label: 'Urdu',
    nativeLabel: 'اردو',
    direction: 'rtl',
    pronunciationCue: 'Refined native Urdu (Nastaliq) diction, soft qaaf/khay articulation, and poetic cadence',
    sampleScript:
      'پہلا دن۔ سائرن بجا، اور سب نے کہا یہ صرف ایک مشق ہے۔ <breath> پھر خبریں بند ہو گئیں۔ خاموشی پر کبھی بھروسہ مت کرو، شہر جاگ رہا ہے۔',
    sampleStyle: 'Deep, expressive male Urdu storyteller with measured, atmospheric pauses',
  },
  {
    id: 'bengali',
    label: 'Bengali',
    nativeLabel: 'বাংলা',
    direction: 'ltr',
    pronunciationCue: 'Natural Bengali pronunciation, clear vowel resonance, and storytelling rhythm',
    sampleScript:
      'রাত গভীর হচ্ছে, আর দূরের রাস্তায় শুধু হালকা বৃষ্টির শব্দ। <breath> জানালার বাইরে শহরটা যেন নিঃশ্বাস চেপে অপেক্ষা করছে।',
    sampleStyle: 'Warm, atmospheric Bengali narrator with unhurried pacing',
  },
  {
    id: 'tamil',
    label: 'Tamil',
    nativeLabel: 'தமிழ்',
    direction: 'ltr',
    pronunciationCue: 'Clear native Tamil pronunciation and balanced syllable rhythm',
    sampleScript:
      'முதல் நாள். நகரம் முழுவதும் அமைதியாக இருந்தது. <breath> ஆனால் அந்த அமைதிக்குள் ஒரு எதிர்பார்ப்பு ஒளிந்திருந்தது.',
    sampleStyle: 'Clear, poised Tamil narrator with calm cinematic delivery',
  },
  {
    id: 'telugu',
    label: 'Telugu',
    nativeLabel: 'తెలుగు',
    direction: 'ltr',
    pronunciationCue: 'Natural Telugu pronunciation with smooth melodic phrasing',
    sampleScript:
      'మొదటి రోజు. వీధులన్నీ నిశ్శబ్దంగా ఉన్నాయి. <breath> కానీ దూరం నుంచి ఒక చిన్న శబ్దం వినిపించింది.',
    sampleStyle: 'Grounded Telugu narrator with steady, expressive pacing',
  },
  {
    id: 'marathi',
    label: 'Marathi',
    nativeLabel: 'मराठी',
    direction: 'ltr',
    pronunciationCue: 'Clear native Marathi pronunciation and crisp consonant articulation',
    sampleScript:
      'पहिला दिवस. संपूर्ण शहर शांत झाले होते. <breath> पण त्या शांततेतही एक वेगळीच चाहूल होती.',
    sampleStyle: 'Confident, resonant Marathi narrator with deliberate pacing',
  },
  {
    id: 'gujarati',
    label: 'Gujarati',
    nativeLabel: 'ગુજરાતી',
    direction: 'ltr',
    pronunciationCue: 'Natural Gujarati pronunciation and warm conversational flow',
    sampleScript:
      'પહેલો દિવસ. આખું શહેર શાંત હતું. <breath> છતાં દૂરથી કોઈ અવાજ ધીમે ધીમે નજીક આવી રહ્યો હતો.',
    sampleStyle: 'Warm, clear Gujarati storyteller with natural pauses',
  },
  {
    id: 'kannada',
    label: 'Kannada',
    nativeLabel: 'ಕನ್ನಡ',
    direction: 'ltr',
    pronunciationCue: 'Clear native Kannada pronunciation and measured diction',
    sampleScript:
      'ಮೊದಲ ದಿನ. ಇಡೀ ನಗರ ನಿಶ್ಯಬ್ದವಾಗಿತ್ತು. <breath> ಆದರೆ ಕತ್ತಲೆಯಲ್ಲಿ ಯಾರೋ ನಡೆದು ಬರುತ್ತಿರುವ ಸದ್ದು ಕೇಳಿಸಿತು.',
    sampleStyle: 'Measured, authoritative Kannada narrator',
  },
  {
    id: 'malayalam',
    label: 'Malayalam',
    nativeLabel: 'മലയാളം',
    direction: 'ltr',
    pronunciationCue: 'Natural Malayalam pronunciation and smooth rhythmic articulation',
    sampleScript:
      'ഒന്നാം ദിവസം. നഗരം മുഴുവൻ നിശബ്ദമായിരുന്നു. <breath> പക്ഷേ ആ ഇരുട്ടിൽ ആരോ കാത്തിരിക്കുന്നുണ്ടായിരുന്നു.',
    sampleStyle: 'Calm, expressive Malayalam narrator with natural pauses',
  },
  {
    id: 'punjabi',
    label: 'Punjabi',
    nativeLabel: 'ਪੰਜਾਬੀ',
    direction: 'ltr',
    pronunciationCue: 'Natural Punjabi pronunciation, warm tone, and clear emphasis',
    sampleScript:
      'ਪਹਿਲਾ ਦਿਨ। ਸੜਕਾਂ ਤੇ ਪੂਰੀ ਚੁੱਪ ਸੀ। <breath> ਪਰ ਦੂਰੋਂ ਕਿਸੇ ਕਦਮਾਂ ਦੀ ਆਵਾਜ਼ ਹੌਲੀ-ਹੌਲੀ ਨੇੜੇ ਆ ਰਹੀ ਸੀ।',
    sampleStyle: 'Rich, grounded Punjabi narrator with steady suspenseful pacing',
  },
  {
    id: 'english',
    label: 'English',
    nativeLabel: 'English',
    direction: 'ltr',
    pronunciationCue: 'Clear, natural studio English pronunciation',
    sampleScript:
      'Before sunrise reaches the ridge, <breath> the weather station already records its first shift in pressure.',
    sampleStyle: 'Warm, unhurried documentary narrator',
  },
];

export const VALID_LANGUAGE_IDS = new Set<VoiceLanguageId>(
  VOICE_LANGUAGES.map((l) => l.id),
);

export function getLanguageOption(id?: VoiceLanguageId): VoiceLanguageOption {
  return VOICE_LANGUAGES.find((l) => l.id === id) ?? VOICE_LANGUAGES[0];
}

export const VOICE_PERSONAS: VoicePersona[] = [
  {
    id: 'Kore',
    name: 'Kore',
    gender: 'female',
    register: 'Warm mezzo-alto',
    character: 'Clear, poised, articulate',
    bestFor: 'Narration, product walkthroughs, podcast co-hosting',
  },
  {
    id: 'Zephyr',
    name: 'Zephyr',
    gender: 'female',
    register: 'Light soprano',
    character: 'Airy, gentle, reassuring',
    bestFor: 'Guided meditation, accessibility readers, warm assistants',
  },
  {
    id: 'Puck',
    name: 'Puck',
    gender: 'male',
    register: 'Bright tenor',
    character: 'Upbeat, agile, conversational',
    bestFor: 'Podcast hosting, lively explainers, dialogue leads',
  },
  {
    id: 'Charon',
    name: 'Charon',
    gender: 'male',
    register: 'Deep baritone',
    character: 'Measured, grounded, authoritative',
    bestFor: 'Documentaries, announcements, calm briefings',
  },
  {
    id: 'Fenrir',
    name: 'Fenrir',
    gender: 'male',
    register: 'Rich low-mid',
    character: 'Expressive, resonant, dramatic',
    bestFor: 'Audio fiction, trailers, character voice design',
  },
];

export function getVoicesByGender(filter: VoiceGenderFilter): VoicePersona[] {
  if (filter === 'all') return VOICE_PERSONAS;
  return VOICE_PERSONAS.filter((v) => v.gender === filter);
}

export function getVoicePersona(id: PrebuiltVoiceName): VoicePersona {
  return VOICE_PERSONAS.find((v) => v.id === id) ?? VOICE_PERSONAS[0];
}

export const TRENDING_REEL_VOICES: TrendingVoicePreset[] = [
  {
    id: 'viral-deep-motivation',
    title: 'Deep Viral Motivation',
    gender: 'male',
    baseVoice: 'Charon',
    toneLabel: 'Heavy close-mic baritone',
    bestFor: 'Mindset, gym, quotes & viral storytelling Reels',
    stylePrompt:
      'Close-mic studio condenser warmth, deep resonant male baritone narrator, dramatic short pauses after every sentence, bold punchy viral reel delivery',
    sampleLanguage: 'hinglish',
    sampleScript:
      'Ek baat yaad rakhna. <breath> Jo aaj tumhari mehnat par has rahe hain, kal wahi tumhari kahani doosron ko sunayenge. Bas rukna mat.',
  },
  {
    id: 'dark-mystery-reel',
    title: 'Dark Mystery Narrator',
    gender: 'male',
    baseVoice: 'Fenrir',
    toneLabel: 'Suspenseful low gravel',
    bestFor: 'Horror, dark psychology & true-story Reels',
    stylePrompt:
      'Intimate close-mic eerie male thriller voice, low gravel resonance, slow suspenseful pacing with tense breaths and chilling emphasis',
    sampleLanguage: 'hinglish',
    sampleScript:
      'Raat ke theek teen baje, <breath> agar achanak tumhari aankh khule, toh sheeshe ki taraf bilkul mat dekhna.',
  },
  {
    id: 'fast-viral-hook',
    title: 'Fast Scroll-Stopper Hook',
    gender: 'male',
    baseVoice: 'Puck',
    toneLabel: 'High-energy punchy tenor',
    bestFor: 'Tech tricks, AI facts & 3-second Reel hooks',
    stylePrompt:
      'Bright, urgent social reel creator voice, energetic upbeat male tenor, crisp fast pacing with punchy upward inflection on hook words',
    sampleLanguage: 'hinglish',
    sampleScript:
      'Ruko! Scroll mat karo. <gasp> Yeh ek chhoti si trick tumhare roz ke do ghante bacha sakti hai, aakhri tak zaroor sunna.',
  },
  {
    id: 'soft-aesthetic-shayari',
    title: 'Soft Aesthetic Shayari',
    gender: 'female',
    baseVoice: 'Zephyr',
    toneLabel: 'Intimate breathy soprano',
    bestFor: 'Late-night shayari, poetry & aesthetic Reels',
    stylePrompt:
      'Warm close-mic intimate female voice, soft breathy poetic cadence, gentle melancholic pauses, soothing midnight aesthetic reel delivery',
    sampleLanguage: 'hinglish',
    sampleScript:
      'Kuch baatein lafzon mein nahi aati. <breath> Bas aankhon ki khamoshi aur raat ka sukoon sab kuch keh jaata hai.',
  },
  {
    id: 'crisp-storytime-host',
    title: 'Crisp Storytime Host',
    gender: 'female',
    baseVoice: 'Kore',
    toneLabel: 'Polished studio alto',
    bestFor: 'Luxury brand breakdowns & creator storytime Reels',
    stylePrompt:
      'Crisp studio-compressed female creator voice, confident conversational storytelling pace, bright presence, clear engaging reel hook delivery',
    sampleLanguage: 'hinglish',
    sampleScript:
      'Kya aapne kabhi socha hai ke duniya ke sabse bade luxury brands ads se zyada khamoshi par kyun kharch karte hain? <breath> Chaliye samajhte hain.',
  },
];

export function getTrendingVoicesByGender(
  filter: VoiceGenderFilter,
): TrendingVoicePreset[] {
  if (filter === 'all') return TRENDING_REEL_VOICES;
  return TRENDING_REEL_VOICES.filter((v) => v.gender === filter);
}

export function getTrendingVoicePreset(id: string): TrendingVoicePreset {
  return TRENDING_REEL_VOICES.find((v) => v.id === id) ?? TRENDING_REEL_VOICES[0];
}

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
  'Close-mic studio condenser warmth, deep resonant baritone narrator, bold viral reel pacing',
  'Intimate close-mic eerie thriller voice, slow suspenseful pacing with tense breaths',
  'Warm close-mic breathy poetic female voice, gentle aesthetic reel delivery',
  'Bright urgent creator hook, fast crisp social reel cadence',
  'Warm, unhurried documentary narrator',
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
    language: 'hinglish',
    summary: 'Slow, suspenseful Hinglish survival narration in a deep baritone male voice.',
    singleVoice: 'Charon',
    singleStyle:
      'Deep, iconic baritone male thriller narrator, slow suspenseful Hinglish pacing, dramatic pauses, grounded Hindi-English pronunciation',
    speakerA: { name: 'Alex', voice: 'Puck', style: 'Enthusiastic podcast host' },
    speakerB: { name: 'Sam', voice: 'Kore', style: 'Curious, articulate co-host' },
    script: HINGLISH_DAY_ONE_SCRIPT,
  },
  {
    id: 'hindi-suspense',
    title: 'Hindi Narration',
    mode: 'single',
    engine: 'expressive',
    language: 'hindi',
    summary: 'Devanagari Hindi storytelling in a deep male baritone voice.',
    singleVoice: 'Charon',
    singleStyle: 'Deep, grounded male Hindi narrator with measured suspenseful pauses',
    speakerA: { name: 'Aarav', voice: 'Puck', style: 'Warm host' },
    speakerB: { name: 'Meera', voice: 'Kore', style: 'Curious co-host' },
    script: VOICE_LANGUAGES.find((l) => l.id === 'hindi')!.sampleScript,
  },
  {
    id: 'urdu-story',
    title: 'Urdu Storytelling',
    mode: 'single',
    engine: 'expressive',
    language: 'urdu',
    summary: 'Right-to-left Urdu script with refined diction and atmospheric pauses.',
    singleVoice: 'Charon',
    singleStyle: 'Deep, expressive male Urdu storyteller with measured, atmospheric pauses',
    speakerA: { name: 'Zain', voice: 'Charon', style: 'Thoughtful host' },
    speakerB: { name: 'Sana', voice: 'Kore', style: 'Articulate co-host' },
    script: VOICE_LANGUAGES.find((l) => l.id === 'urdu')!.sampleScript,
  },
  {
    id: 'product-brief',
    title: 'Product Briefing',
    mode: 'single',
    engine: 'standard',
    language: 'english',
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
    language: 'english',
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

export function buildEffectiveSpeechStyle(
  userStyle: string,
  languageId?: VoiceLanguageId,
): string {
  const trimmedStyle = userStyle.trim();
  const lang = getLanguageOption(languageId);
  if (!trimmedStyle) {
    return lang.pronunciationCue;
  }
  const lower = trimmedStyle.toLowerCase();
  if (lower.includes(lang.label.toLowerCase())) {
    return trimmedStyle;
  }
  return `${lang.pronunciationCue}; ${trimmedStyle}`;
}

export function validateSpeechRequest(
  raw: Partial<SpeechGenerationInput>,
): { ok: true; normalized: SpeechGenerationInput } | { ok: false; error: string } {
  const mode: GenerationMode = raw.mode === 'dual' ? 'dual' : 'single';
  const engine: TtsEngineChoice =
    raw.engine === 'expressive' || raw.engine === 'standard' ? raw.engine : 'auto';
  const language: VoiceLanguageId = VALID_LANGUAGE_IDS.has(
    raw.language as VoiceLanguageId,
  )
    ? (raw.language as VoiceLanguageId)
    : 'hinglish';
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
      language,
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
