import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, AudioLines, Loader2, Plus } from 'lucide-react';
import { AudioMonitor, VoiceTake } from './components/AudioMonitor';
import { StudioHeader } from './components/StudioHeader';
import { TakeFilter, TakeLibrary } from './components/TakeLibrary';
import { base64ToUint8Array, extractWavPeaks } from './lib/audioWaveform';
import {
  cleanTimestampedScript,
  estimateSpeechDurationSeconds,
  formatDuration,
  GenerationMode,
  getLanguageOption,
  getTrendingVoicePreset,
  getTrendingVoicesByGender,
  getVoicePersona,
  getVoicesByGender,
  HINGLISH_DAY_ONE_SCRIPT,
  insertCueAtCursor,
  PrebuiltVoiceName,
  SAMPLE_PRESETS,
  SamplePreset,
  selectTtsModel,
  SpeakerConfig,
  STYLE_SUGGESTIONS,
  TRENDING_REEL_VOICES,
  TrendingVoicePreset,
  TtsEngineChoice,
  validateSpeechRequest,
  VOCAL_CUES,
  VOICE_LANGUAGES,
  VOICE_PERSONAS,
  VoiceBankTab,
  VoiceGenderFilter,
  VoiceLanguageId,
} from './lib/voiceStudio';

const STORAGE_KEY = 'cadence_studio_takes_v1';
const MAX_STORED_TAKES = 10;

const FEATURED_HINGLISH_TAKE: VoiceTake = {
  id: 'hinglish-day-one-charon',
  createdAt: '2026-12-08T15:09:00.000Z',
  mode: 'single',
  model: 'gemini-3.8-flash-tts',
  language: 'hinglish',
  gender: 'male',
  voiceLabel: 'Charon (Day One Hinglish)',
  styleSummary:
    'Deep, iconic baritone male thriller narrator, slow suspenseful Hinglish pacing',
  scriptPreview: HINGLISH_DAY_ONE_SCRIPT.replace(/\s+/g, ' '),
  durationSeconds: 95.33,
  byteLength: 4583600,
  audioUrl: '/assets/audio/day-one-hinglish-male.wav',
  peaks: [
    0.45, 0.596, 0.608, 0.461, 1, 0.321, 0.719, 0.499, 0.285, 0.285, 0.571,
    0.672, 0.398, 0.277, 0.489, 0.211, 0.31, 0.402, 0.482, 0.211, 0.386,
    0.487, 0.415, 0.301, 0.86, 0.48, 0.267, 0.541, 0.697, 0.324, 0.287,
    0.234, 0.273, 0.588, 0.314, 0.208, 0.336, 0.219, 0.389, 0.494, 0.529,
    0.308, 0.659, 0.355, 0.27, 0.479, 0.404, 0.643, 0.271, 0.436, 0.222,
    0.539, 0.773, 0.449, 0.333, 0.208,
  ],
};

function loadStoredTakes(): VoiceTake[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return [FEATURED_HINGLISH_TAKE];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [FEATURED_HINGLISH_TAKE];
    const valid = parsed.filter(
      (item): item is VoiceTake =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        (typeof item.audioBase64 === 'string' || typeof item.audioUrl === 'string') &&
        Array.isArray(item.peaks),
    );
    return valid;
  } catch {
    return [FEATURED_HINGLISH_TAKE];
  }
}

function saveStoredTakes(takes: VoiceTake[]): void {
  const trimmed = takes.slice(0, MAX_STORED_TAKES);
  for (let count = trimmed.length; count >= 0; count--) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed.slice(0, count)));
      return;
    } catch {
      // Drop oldest take if localStorage quota is tight
    }
  }
}

export default function App() {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [mode, setMode] = useState<GenerationMode>('single');
  const [engine, setEngine] = useState<TtsEngineChoice>(SAMPLE_PRESETS[0].engine);
  const [language, setLanguage] = useState<VoiceLanguageId>(
    SAMPLE_PRESETS[0].language,
  );
  const [script, setScript] = useState<string>(SAMPLE_PRESETS[0].script);
  const [singleVoice, setSingleVoice] = useState<PrebuiltVoiceName>(
    SAMPLE_PRESETS[0].singleVoice,
  );
  const [singleStyle, setSingleStyle] = useState<string>(
    SAMPLE_PRESETS[0].singleStyle,
  );
  const [speakerA, setSpeakerA] = useState<SpeakerConfig>(
    SAMPLE_PRESETS[4].speakerA,
  );
  const [speakerB, setSpeakerB] = useState<SpeakerConfig>(
    SAMPLE_PRESETS[4].speakerB,
  );

  const [takes, setTakes] = useState<VoiceTake[]>(() => loadStoredTakes());
  const [activeTakeId, setActiveTakeId] = useState<string | null>(() => {
    const initial = loadStoredTakes();
    return initial[0]?.id ?? null;
  });
  const [takeFilter, setTakeFilter] = useState<TakeFilter>('all');
  const [voiceBankTab, setVoiceBankTab] = useState<VoiceBankTab>('studio');
  const [voiceGenderFilter, setVoiceGenderFilter] =
    useState<VoiceGenderFilter>('all');
  const [selectedTrendingId, setSelectedTrendingId] = useState<string>(
    TRENDING_REEL_VOICES[0].id,
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{
    current: number;
    total: number;
    voiceName: string;
  } | null>(null);
  const batchAbortRef = useRef<AbortController | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    saveStoredTakes(takes);
  }, [takes]);

  const activeTake = useMemo(
    () => takes.find((t) => t.id === activeTakeId) ?? takes[0] ?? null,
    [takes, activeTakeId],
  );

  const estimatedSeconds = useMemo(
    () => estimateSpeechDurationSeconds(script),
    [script],
  );

  const selectedModel = useMemo(
    () =>
      selectTtsModel({
        mode,
        engine,
        script,
        singleStyle,
      }),
    [mode, engine, script, singleStyle],
  );

  const activeLanguage = useMemo(
    () => getLanguageOption(language),
    [language],
  );

  const visiblePersonas = useMemo(
    () => getVoicesByGender(voiceGenderFilter),
    [voiceGenderFilter],
  );

  const visibleTrendingVoices = useMemo(
    () => getTrendingVoicesByGender(voiceGenderFilter),
    [voiceGenderFilter],
  );

  const activeTrendingPreset = useMemo(
    () => getTrendingVoicePreset(selectedTrendingId),
    [selectedTrendingId],
  );

  const applyPreset = (preset: SamplePreset) => {
    setMode(preset.mode);
    setEngine(preset.engine);
    setLanguage(preset.language);
    setScript(preset.script);
    setSingleVoice(preset.singleVoice);
    setSingleStyle(preset.singleStyle);
    setSpeakerA(preset.speakerA);
    setSpeakerB(preset.speakerB);
    setErrorMessage(null);
  };

  const handleSelectTrendingVoice = (preset: TrendingVoicePreset) => {
    setVoiceBankTab('trending');
    setSelectedTrendingId(preset.id);
    setSingleVoice(preset.baseVoice);
    setEngine('expressive');
    setSingleStyle(preset.stylePrompt);
    setErrorMessage(null);
  };

  const handleLoadTrendingSample = (preset: TrendingVoicePreset) => {
    setMode('single');
    setVoiceBankTab('trending');
    setSelectedTrendingId(preset.id);
    setSingleVoice(preset.baseVoice);
    setEngine('expressive');
    setLanguage(preset.sampleLanguage);
    setSingleStyle(preset.stylePrompt);
    setScript(preset.sampleScript);
    setErrorMessage(null);
  };

  const handleLoadLanguageSample = (langId: VoiceLanguageId) => {
    const langOpt = getLanguageOption(langId);
    setMode('single');
    setEngine('expressive');
    setLanguage(langId);
    setScript(langOpt.sampleScript);
    setSingleStyle(langOpt.sampleStyle);
    setErrorMessage(null);
  };

  const handleNewScript = () => {
    setScript('');
    setErrorMessage(null);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const handleInsertCue = (cueToken: string) => {
    const el = textareaRef.current;
    const start = el?.selectionStart ?? script.length;
    const end = el?.selectionEnd ?? script.length;
    const { nextText, nextCursor } = insertCueAtCursor(
      script,
      cueToken,
      start,
      end,
    );
    setScript(nextText);
    setErrorMessage(null);
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(nextCursor, nextCursor);
      }
    });
  };

  const handleAppendSpeakerTurn = (speakerName: string) => {
    const trimmed = script.trimEnd();
    const prefix = trimmed.length > 0 ? `${trimmed}\n${speakerName}: ` : `${speakerName}: `;
    setScript(prefix);
    setErrorMessage(null);
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(prefix.length, prefix.length);
      }
    });
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErrorMessage(null);

    const validation = validateSpeechRequest({
      mode,
      engine,
      language,
      script,
      singleVoice,
      singleStyle,
      speakerA,
      speakerB,
    });

    if (!validation.ok) {
      setErrorMessage(validation.error);
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validation.normalized),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(
          data?.error || 'Could not generate voice audio. Please try again.',
        );
        return;
      }

      const wavBytes = base64ToUint8Array(data.audioBase64);
      const peaks = extractWavPeaks(wavBytes, 56);
      const newTake: VoiceTake = {
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}`,
        createdAt: new Date().toISOString(),
        mode: validation.normalized.mode,
        model: data.model,
        language: validation.normalized.language,
        gender:
          validation.normalized.mode === 'single'
            ? getVoicePersona(validation.normalized.singleVoice).gender
            : undefined,
        voiceLabel:
          validation.normalized.mode === 'dual'
            ? `${validation.normalized.speakerA.name} & ${validation.normalized.speakerB.name}`
            : voiceBankTab === 'trending'
              ? `${activeTrendingPreset.title} (${validation.normalized.singleVoice})`
              : validation.normalized.singleVoice,
        styleSummary:
          validation.normalized.mode === 'dual'
            ? `${validation.normalized.speakerA.voice} + ${validation.normalized.speakerB.voice}`
            : validation.normalized.singleStyle,
        scriptPreview: validation.normalized.script.replace(/\s+/g, ' '),
        durationSeconds: Number(data.durationSeconds) || 1,
        byteLength: Number(data.byteLength) || wavBytes.length,
        audioBase64: data.audioBase64,
        peaks,
      };

      setTakes((prev) => [newTake, ...prev]);
      setActiveTakeId(newTake.id);
    } catch {
      setErrorMessage(
        'Network error while reaching the voice synthesis server. Check your connection and try again.',
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateAllVoices = async () => {
    setErrorMessage(null);

    const targets =
      voiceBankTab === 'trending'
        ? getTrendingVoicesByGender(voiceGenderFilter).map((preset) => ({
            voice: preset.baseVoice,
            gender: preset.gender,
            label: `${preset.title} (${preset.baseVoice})`,
            progressLabel: preset.title,
            style: preset.stylePrompt,
            styleSummary: preset.toneLabel,
            targetEngine: 'expressive' as TtsEngineChoice,
          }))
        : getVoicesByGender(voiceGenderFilter).map((persona) => ({
            voice: persona.id,
            gender: persona.gender,
            label: persona.name,
            progressLabel: persona.name,
            style: singleStyle,
            styleSummary: singleStyle,
            targetEngine: engine,
          }));

    if (targets.length === 0) return;

    const firstValidation = validateSpeechRequest({
      mode: 'single',
      engine: targets[0].targetEngine,
      language,
      script,
      singleVoice: targets[0].voice,
      singleStyle: targets[0].style,
      speakerA,
      speakerB,
    });

    if (!firstValidation.ok) {
      setErrorMessage(firstValidation.error);
      return;
    }

    const controller = new AbortController();
    batchAbortRef.current = controller;
    setIsGenerating(true);

    try {
      for (let i = 0; i < targets.length; i++) {
        if (controller.signal.aborted) break;
        const target = targets[i];
        setBatchProgress({
          current: i + 1,
          total: targets.length,
          voiceName: target.progressLabel,
        });

        const validation = validateSpeechRequest({
          mode: 'single',
          engine: target.targetEngine,
          language,
          script,
          singleVoice: target.voice,
          singleStyle: target.style,
          speakerA,
          speakerB,
        });
        if (!validation.ok) continue;

        const response = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify(validation.normalized),
        });

        const data = await response.json();
        if (!response.ok) {
          setErrorMessage(
            data?.error ||
              `Failed while generating ${target.progressLabel}. Completed ${i} of ${targets.length}.`,
          );
          break;
        }

        const wavBytes = base64ToUint8Array(data.audioBase64);
        const peaks = extractWavPeaks(wavBytes, 56);
        const newTake: VoiceTake = {
          id:
            typeof crypto !== 'undefined' && crypto.randomUUID
              ? crypto.randomUUID()
              : `${Date.now()}-${i}-${target.voice}`,
          createdAt: new Date().toISOString(),
          mode: 'single',
          model: data.model,
          language: validation.normalized.language,
          gender: target.gender,
          voiceLabel: target.label,
          styleSummary: target.styleSummary || validation.normalized.singleStyle,
          scriptPreview: validation.normalized.script.replace(/\s+/g, ' '),
          durationSeconds: Number(data.durationSeconds) || 1,
          byteLength: Number(data.byteLength) || wavBytes.length,
          audioBase64: data.audioBase64,
          peaks,
        };

        setTakes((prev) => [newTake, ...prev]);
        setActiveTakeId(newTake.id);

        if (i < targets.length - 1 && !controller.signal.aborted) {
          await new Promise<void>((resolve) => {
            const timer = setTimeout(resolve, 600);
            controller.signal.addEventListener(
              'abort',
              () => {
                clearTimeout(timer);
                resolve();
              },
              { once: true },
            );
          });
        }
      }
    } catch (err: unknown) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setErrorMessage(
          'Network error while generating voices. Check your connection and try again.',
        );
      }
    } finally {
      batchAbortRef.current = null;
      setBatchProgress(null);
      setIsGenerating(false);
    }
  };

  const handleCancelBatch = () => {
    batchAbortRef.current?.abort();
  };

  const handleDeleteTake = (id: string) => {
    setTakes((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (activeTakeId === id) {
        setActiveTakeId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <StudioHeader onNewScript={handleNewScript} />

      <main className="mx-auto max-w-[1320px] px-6 py-8">
        <section id="workspace" aria-label="Voice generation workspace">
          <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                Generate studio-ready voices from script
              </h1>
              <p className="mt-2 text-base text-slate-600">
                Cast single-speaker narrations or two-host dialogues with natural vocal direction, breath cues, and 24 kHz WAV export.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Output: 24 kHz Mono WAV</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">
                {selectedModel === 'gemini-3.8-flash-tts'
                  ? 'Expressive Engine'
                  : 'Standard Engine'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            {/* Left Workbench Column: Script, Cues & Voice Casting */}
            <form
              onSubmit={handleGenerate}
              className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6"
              noValidate
            >
              {/* Mode & Sample Presets */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div
                  role="group"
                  aria-label="Speaker mode"
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMode('single');
                      setErrorMessage(null);
                    }}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      mode === 'single'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Single Speaker
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('dual');
                      setErrorMessage(null);
                    }}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      mode === 'dual'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Dual Dialogue
                  </button>
                </div>

                {mode === 'single' && (
                  <div
                    role="group"
                    aria-label="Voice engine preference"
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
                  >
                    {(
                      [
                        { id: 'auto', label: 'Auto' },
                        { id: 'standard', label: 'Standard' },
                        { id: 'expressive', label: 'Expressive' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setEngine(opt.id)}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          engine === opt.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Language Selector: Urdu, Hindi, Hinglish & Indian Regional Languages */}
              <div className="mt-5 flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2.5">
                  <label
                    htmlFor="voice-language-select"
                    className="text-xs font-semibold text-slate-700 whitespace-nowrap"
                  >
                    Language
                  </label>
                  <select
                    id="voice-language-select"
                    value={language}
                    onChange={(e) => {
                      const nextLang = e.target.value as VoiceLanguageId;
                      setLanguage(nextLang);
                      setErrorMessage(null);
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 focus:border-[#2563EB] focus:outline-none"
                  >
                    {VOICE_LANGUAGES.map((lang) => (
                      <option key={lang.id} value={lang.id}>
                        {lang.label} — {lang.nativeLabel}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => handleLoadLanguageSample(language)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
                  >
                    Load {activeLanguage.label} Sample
                  </button>
                </div>

                <div
                  role="group"
                  aria-label="Quick language shortcuts"
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start sm:self-auto"
                >
                  {(['hinglish', 'hindi', 'urdu'] as VoiceLanguageId[]).map(
                    (langId) => {
                      const opt = getLanguageOption(langId);
                      return (
                        <button
                          key={langId}
                          type="button"
                          onClick={() => handleLoadLanguageSample(langId)}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            language === langId
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    },
                  )}
                </div>
              </div>

              {/* Sample Starters */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-500 mr-1">
                  Presets:
                </span>
                {SAMPLE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
                  >
                    {preset.title}
                  </button>
                ))}
              </div>

              {/* Script Textarea */}
              <div className="mt-5">
                <div className="mb-2 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <label
                    htmlFor="voice-script-input"
                    className="text-sm font-semibold text-slate-900 whitespace-nowrap"
                  >
                    {mode === 'dual' ? 'Dialogue Script' : 'Spoken Script'}
                  </label>
                  <div className="flex items-center gap-2 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    <span>{activeLanguage.label}</span>
                    <span aria-hidden="true">·</span>
                    <span>{script.length.toLocaleString()} / 4,000 chars</span>
                    <span aria-hidden="true">·</span>
                    <span>Est. {formatDuration(estimatedSeconds)}</span>
                  </div>
                </div>

                <textarea
                  ref={textareaRef}
                  id="voice-script-input"
                  dir={activeLanguage.direction}
                  rows={6}
                  value={script}
                  onChange={(e) => {
                    setScript(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder={
                    mode === 'dual'
                      ? `${speakerA.name}: Welcome to the show!\n${speakerB.name}: Glad to be here |yeah|.`
                      : activeLanguage.direction === 'rtl'
                        ? 'اردو یا کسی بھی ہندوستانی زبان میں اسکرپٹ لکھیں...'
                        : 'Write or paste the text you want spoken aloud...'
                  }
                  className={`w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15 ${
                    activeLanguage.direction === 'rtl' ? 'text-right' : ''
                  }`}
                />

                {/* Cue Insertion Strip */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-slate-500 mr-1">
                      Insert cue:
                    </span>
                    {VOCAL_CUES.filter(
                      (cue) => mode === 'dual' || cue.category === 'burst',
                    ).map((cue) => (
                      <button
                        key={cue.token}
                        type="button"
                        onClick={() => handleInsertCue(cue.token)}
                        title={cue.description}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                      >
                        {cue.token}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setScript((prev) => cleanTimestampedScript(prev));
                        setErrorMessage(null);
                      }}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
                    >
                      Clean Timestamps
                    </button>

                    {mode === 'dual' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleAppendSpeakerTurn(speakerA.name || 'Alex')}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                          {speakerA.name || 'Speaker 1'} turn
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAppendSpeakerTurn(speakerB.name || 'Sam')}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                          {speakerB.name || 'Speaker 2'} turn
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Voice Casting & Style Direction */}
              <div className="mt-6 border-t border-slate-100 pt-6">
                {mode === 'single' ? (
                  <div>
                    <div className="mb-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-baseline gap-2">
                          <h2 className="font-display text-sm font-semibold text-slate-900">
                            Voice Persona
                          </h2>
                          <span className="text-xs text-slate-500">
                            {voiceBankTab === 'trending'
                              ? visibleTrendingVoices.length
                              : visiblePersonas.length}{' '}
                            available
                          </span>
                        </div>

                        <div
                          role="group"
                          aria-label="Voice bank"
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
                        >
                          <button
                            type="button"
                            onClick={() => setVoiceBankTab('studio')}
                            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              voiceBankTab === 'studio'
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Studio Cast
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setVoiceBankTab('trending');
                              const matching =
                                getTrendingVoicesByGender(voiceGenderFilter);
                              const chosen =
                                matching.find((v) => v.id === selectedTrendingId) ??
                                matching[0] ??
                                TRENDING_REEL_VOICES[0];
                              setSelectedTrendingId(chosen.id);
                              setSingleVoice(chosen.baseVoice);
                              setEngine('expressive');
                              setSingleStyle(chosen.stylePrompt);
                            }}
                            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              voiceBankTab === 'trending'
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Trending Reels
                          </button>
                        </div>
                      </div>

                      <div
                        role="group"
                        aria-label="Filter voices by gender"
                        className="inline-flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1 sm:self-auto"
                      >
                        {(
                          [
                            { id: 'all', label: 'All (5)' },
                            { id: 'male', label: 'Male (3)' },
                            { id: 'female', label: 'Female (2)' },
                          ] as const
                        ).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                              setVoiceGenderFilter(tab.id);
                              if (voiceBankTab === 'trending') {
                                const matchingTrending =
                                  getTrendingVoicesByGender(tab.id);
                                if (
                                  matchingTrending.length > 0 &&
                                  !matchingTrending.some(
                                    (m) => m.id === selectedTrendingId,
                                  )
                                ) {
                                  const nextPreset = matchingTrending[0];
                                  setSelectedTrendingId(nextPreset.id);
                                  setSingleVoice(nextPreset.baseVoice);
                                  setEngine('expressive');
                                  setSingleStyle(nextPreset.stylePrompt);
                                }
                              } else {
                                const matching = getVoicesByGender(tab.id);
                                if (
                                  matching.length > 0 &&
                                  !matching.some((m) => m.id === singleVoice)
                                ) {
                                  setSingleVoice(matching[0].id);
                                }
                              }
                            }}
                            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              voiceGenderFilter === tab.id
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {voiceBankTab === 'studio' ? (
                      <div
                        role="radiogroup"
                        aria-label="Single speaker voice"
                        className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                      >
                        {visiblePersonas.map((persona, index) => {
                          const selected = singleVoice === persona.id;
                          const isLastOdd =
                            visiblePersonas.length % 2 === 1 &&
                            index === visiblePersonas.length - 1;
                          const genderLabel =
                            persona.gender === 'male' ? 'Male' : 'Female';
                          return (
                            <button
                              key={persona.id}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              onClick={() => setSingleVoice(persona.id)}
                              className={`flex flex-col items-start rounded-lg border p-3.5 text-left transition-colors ${
                                isLastOdd
                                  ? 'sm:col-span-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4'
                                  : ''
                              } ${
                                selected
                                  ? 'border-[#2563EB] bg-[#2563EB]/[0.04]'
                                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                              }`}
                            >
                              <div
                                className={`flex items-center justify-between gap-2 ${
                                  isLastOdd ? 'sm:justify-start sm:gap-3' : 'w-full'
                                }`}
                              >
                                <span className="text-sm font-semibold text-slate-900">
                                  {persona.name}
                                </span>
                                <span className="text-xs text-slate-500">
                                  {genderLabel} · {persona.register}
                                </span>
                              </div>
                              <span
                                className={`text-xs text-slate-600 ${
                                  isLastOdd ? 'mt-1 sm:mt-0' : 'mt-1'
                                }`}
                              >
                                {persona.character}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div
                        role="radiogroup"
                        aria-label="Trending Reel voices"
                        className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                      >
                        {visibleTrendingVoices.map((preset, index) => {
                          const selected = selectedTrendingId === preset.id;
                          const isLastOdd =
                            visibleTrendingVoices.length % 2 === 1 &&
                            index === visibleTrendingVoices.length - 1;
                          const genderLabel =
                            preset.gender === 'male' ? 'Male' : 'Female';
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              onClick={() => handleSelectTrendingVoice(preset)}
                              className={`flex flex-col items-start rounded-lg border p-3.5 text-left transition-colors ${
                                isLastOdd
                                  ? 'sm:col-span-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4'
                                  : ''
                              } ${
                                selected
                                  ? 'border-[#2563EB] bg-[#2563EB]/[0.04]'
                                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                              }`}
                            >
                              <div
                                className={`flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 ${
                                  isLastOdd ? 'sm:justify-start sm:gap-3' : 'w-full'
                                }`}
                              >
                                <span className="text-sm font-semibold text-slate-900">
                                  {preset.title}
                                </span>
                                <span className="text-xs text-slate-500">
                                  {genderLabel} · {preset.baseVoice} · {preset.toneLabel}
                                </span>
                              </div>
                              <span
                                className={`text-xs text-slate-600 ${
                                  isLastOdd ? 'mt-1 sm:mt-0' : 'mt-1'
                                }`}
                              >
                                {preset.bestFor}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="mt-5">
                      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                        <label
                          htmlFor="single-style-input"
                          className="block text-sm font-semibold text-slate-900"
                        >
                          Delivery Style &amp; Pacing
                        </label>
                        {voiceBankTab === 'trending' && (
                          <button
                            type="button"
                            onClick={() =>
                              handleLoadTrendingSample(activeTrendingPreset)
                            }
                            className="text-xs font-medium text-[#2563EB] hover:underline underline-offset-4 whitespace-nowrap"
                          >
                            Load {activeTrendingPreset.title} Sample Script
                          </button>
                        )}
                      </div>
                      <input
                        id="single-style-input"
                        type="text"
                        value={singleStyle}
                        onChange={(e) => setSingleStyle(e.target.value)}
                        placeholder="e.g. Warm, unhurried documentary narrator"
                        className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                      />
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {STYLE_SUGGESTIONS.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => setSingleStyle(suggestion)}
                            className="rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 transition-colors"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-baseline justify-between mb-3">
                      <h2 className="font-display text-sm font-semibold text-slate-900">
                        Dialogue Cast
                      </h2>
                      <span className="text-xs text-slate-500">
                        Prefix lines with Speaker Name:
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      {/* Speaker A */}
                      <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/50 p-4">
                        <div className="text-xs font-semibold text-slate-900">
                          Speaker 1
                        </div>
                        <div>
                          <label
                            htmlFor="speaker-a-name"
                            className="block text-xs font-medium text-slate-600 mb-1"
                          >
                            Name in script
                          </label>
                          <input
                            id="speaker-a-name"
                            type="text"
                            value={speakerA.name}
                            onChange={(e) =>
                              setSpeakerA((prev) => ({
                                ...prev,
                                name: e.target.value,
                              }))
                            }
                            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="speaker-a-voice"
                            className="block text-xs font-medium text-slate-600 mb-1"
                          >
                            Voice
                          </label>
                          <select
                            id="speaker-a-voice"
                            value={speakerA.voice}
                            onChange={(e) =>
                              setSpeakerA((prev) => ({
                                ...prev,
                                voice: e.target.value as PrebuiltVoiceName,
                              }))
                            }
                            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
                          >
                            {VOICE_PERSONAS.map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.name} ({v.gender === 'male' ? 'Male' : 'Female'}) — {v.register}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="speaker-a-style"
                            className="block text-xs font-medium text-slate-600 mb-1"
                          >
                            Delivery style
                          </label>
                          <input
                            id="speaker-a-style"
                            type="text"
                            value={speakerA.style}
                            onChange={(e) =>
                              setSpeakerA((prev) => ({
                                ...prev,
                                style: e.target.value,
                              }))
                            }
                            placeholder="e.g. Bright podcast host"
                            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Speaker B */}
                      <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/50 p-4">
                        <div className="text-xs font-semibold text-slate-900">
                          Speaker 2
                        </div>
                        <div>
                          <label
                            htmlFor="speaker-b-name"
                            className="block text-xs font-medium text-slate-600 mb-1"
                          >
                            Name in script
                          </label>
                          <input
                            id="speaker-b-name"
                            type="text"
                            value={speakerB.name}
                            onChange={(e) =>
                              setSpeakerB((prev) => ({
                                ...prev,
                                name: e.target.value,
                              }))
                            }
                            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="speaker-b-voice"
                            className="block text-xs font-medium text-slate-600 mb-1"
                          >
                            Voice
                          </label>
                          <select
                            id="speaker-b-voice"
                            value={speakerB.voice}
                            onChange={(e) =>
                              setSpeakerB((prev) => ({
                                ...prev,
                                voice: e.target.value as PrebuiltVoiceName,
                              }))
                            }
                            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
                          >
                            {VOICE_PERSONAS.map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.name} ({v.gender === 'male' ? 'Male' : 'Female'}) — {v.register}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="speaker-b-style"
                            className="block text-xs font-medium text-slate-600 mb-1"
                          >
                            Delivery style
                          </label>
                          <input
                            id="speaker-b-style"
                            type="text"
                            value={speakerB.style}
                            onChange={(e) =>
                              setSpeakerB((prev) => ({
                                ...prev,
                                style: e.target.value,
                              }))
                            }
                            placeholder="e.g. Curious co-host"
                            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Inline Validation & Error Alert */}
              {errorMessage && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                    aria-hidden="true"
                  />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Submit Action */}
              <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <p className="min-w-0 truncate text-xs text-slate-500 sm:flex-1">
                  {mode === 'dual'
                    ? `${activeLanguage.label} · Casting ${speakerA.name || 'Speaker 1'} (${speakerA.voice}) & ${speakerB.name || 'Speaker 2'} (${speakerB.voice})`
                    : voiceBankTab === 'trending'
                      ? `${activeLanguage.label} · ${activeTrendingPreset.title} (${activeTrendingPreset.baseVoice} · ${activeTrendingPreset.gender === 'male' ? 'Male' : 'Female'})`
                      : `${activeLanguage.label} · ${singleVoice} (${getVoicePersona(singleVoice).gender === 'male' ? 'Male' : 'Female'})${singleStyle ? ` · ${singleStyle}` : ''}`}
                </p>

                <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
                  {mode === 'single' && !batchProgress && (
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={handleGenerateAllVoices}
                      className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                    >
                      {voiceBankTab === 'trending'
                        ? voiceGenderFilter === 'all'
                          ? 'Generate All Trending (5)'
                          : voiceGenderFilter === 'male'
                            ? 'Generate Trending Male (3)'
                            : 'Generate Trending Female (2)'
                        : voiceGenderFilter === 'all'
                          ? 'Generate All (5)'
                          : voiceGenderFilter === 'male'
                            ? 'Generate All Male (3)'
                            : 'Generate All Female (2)'}
                    </button>
                  )}

                  {batchProgress && (
                    <button
                      type="button"
                      onClick={handleCancelBatch}
                      className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      Cancel
                    </button>
                  )}

                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#2563EB] px-6 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        {batchProgress
                          ? `Generating ${batchProgress.current}/${batchProgress.total} (${batchProgress.voiceName})...`
                          : 'Synthesizing voice...'}
                      </>
                    ) : (
                      <>
                        <AudioLines className="h-4 w-4" aria-hidden="true" />
                        Generate Voice
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>

            {/* Right Column: Audio Monitor & Take History */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
              <AudioMonitor
                take={activeTake}
                isGenerating={isGenerating}
                onLoadQuickSample={() => applyPreset(SAMPLE_PRESETS[1])}
              />

              <TakeLibrary
                takes={takes}
                activeTakeId={activeTake?.id ?? null}
                filter={takeFilter}
                onFilterChange={setTakeFilter}
                onSelectTake={(take) => setActiveTakeId(take.id)}
                onDeleteTake={handleDeleteTake}
              />
            </div>
          </div>
        </section>

        {/* Voice Cast & Trending Reel Reference */}
        <section
          id="voice-cast"
          aria-label="Voice cast roster"
          className="mt-12 rounded-xl border border-slate-200 bg-white p-6"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Voice Cast Reference
            </h2>
            <p className="text-xs text-slate-500">
              Studio-calibrated voices and trending Reel styles for single narration or dialogue
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {VOICE_PERSONAS.map((persona) => (
              <div
                key={persona.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {persona.name}
                    </span>
                    <span className="text-xs text-slate-500">
                      {persona.gender === 'male' ? 'Male' : 'Female'} · {persona.register} · {persona.character}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    Best for {persona.bestFor}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMode('single');
                    setVoiceBankTab('studio');
                    setSingleVoice(persona.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 sm:self-center"
                >
                  Use {persona.name}
                </button>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-slate-200 pt-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Trending Reel Voices
              </h3>
              <p className="text-xs text-slate-500">
                Viral social-reel vocal styles crafted with close-mic expressive direction
              </p>
            </div>
            <div className="divide-y divide-slate-100">
              {TRENDING_REEL_VOICES.map((preset) => (
                <div
                  key={preset.id}
                  className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {preset.title}
                      </span>
                      <span className="text-xs text-slate-500">
                        {preset.gender === 'male' ? 'Male' : 'Female'} · {preset.baseVoice} · {preset.toneLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      Best for {preset.bestFor}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      handleLoadTrendingSample(preset);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 sm:self-center"
                  >
                    Use {preset.title}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Expressive Cue Guide */}
        <section
          id="cue-guide"
          aria-label="Expressive vocal cue guide"
          className="mt-8 rounded-xl border border-slate-200 bg-white p-6"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Expressive Cue Reference
            </h2>
            <p className="text-xs text-slate-500">
              Place inline cues directly inside your script for natural timing
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {VOCAL_CUES.map((cue) => (
              <div
                key={cue.token}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/50 p-4"
              >
                <div>
                  <code className="text-sm font-semibold text-slate-900">
                    {cue.token}
                  </code>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                    {cue.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (cue.category === 'backchannel') {
                      setMode('dual');
                    }
                    handleInsertCue(cue.token);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="mt-4 self-start text-xs font-medium text-[#2563EB] hover:underline underline-offset-4"
                >
                  Insert into script
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-[1320px] px-6 py-8 border-t border-slate-200 mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
        <span>Cadence Studio</span>
        <span>24 kHz 16-bit PCM WAV synthesis</span>
      </footer>
    </div>
  );
}
