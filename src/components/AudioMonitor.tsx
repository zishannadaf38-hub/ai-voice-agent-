import { useEffect, useRef, useState } from 'react';
import { Download, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import {
  formatDuration,
  GenerationMode,
  getLanguageOption,
  TtsModelId,
  VoiceGender,
  VoiceLanguageId,
} from '../lib/voiceStudio';
import { formatBytes } from '../lib/audioWaveform';

export interface VoiceTake {
  id: string;
  createdAt: string;
  mode: GenerationMode;
  model: TtsModelId;
  language?: VoiceLanguageId;
  gender?: VoiceGender;
  voiceLabel: string;
  styleSummary: string;
  scriptPreview: string;
  durationSeconds: number;
  byteLength: number;
  audioBase64?: string;
  audioUrl?: string;
  peaks: number[];
}

interface AudioMonitorProps {
  take: VoiceTake | null;
  isGenerating: boolean;
  onLoadQuickSample: () => void;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5] as const;

export function AudioMonitor({
  take,
  isGenerating,
  onLoadQuickSample,
}: AudioMonitorProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!take) {
      setObjectUrl(null);
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      return;
    }

    if (take.audioUrl) {
      setObjectUrl(take.audioUrl);
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(take.durationSeconds);
      return;
    }

    if (!take.audioBase64) {
      setObjectUrl(null);
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      return;
    }

    const binary = atob(take.audioBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    setObjectUrl(url);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(take.durationSeconds);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [take?.id, take?.audioBase64, take?.audioUrl, take?.durationSeconds]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, objectUrl]);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el || !objectUrl) return;
    if (el.paused) {
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const handleRestart = () => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = 0;
    setCurrentTime(0);
  };

  const handleSeek = (ratio: number) => {
    const el = audioRef.current;
    const total = duration || take?.durationSeconds || 0;
    if (!el || total <= 0) return;
    const target = Math.max(0, Math.min(total, ratio * total));
    el.currentTime = target;
    setCurrentTime(target);
  };

  const effectiveDuration = duration > 0 ? duration : (take?.durationSeconds ?? 0);
  const progressRatio =
    effectiveDuration > 0 ? Math.min(1, currentTime / effectiveDuration) : 0;

  return (
    <section
      aria-label="Audio monitor"
      className="rounded-xl border border-slate-200 bg-white p-6"
    >
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Studio Monitor
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {take
              ? `${take.voiceLabel}${take.gender ? ` · ${take.gender === 'male' ? 'Male' : 'Female'}` : ''} · ${getLanguageOption(take.language).label} · 24 kHz WAV · ${formatBytes(take.byteLength)}`
              : 'Preview and export generated audio'}
          </p>
        </div>

        {take && objectUrl && (
          <a
            href={objectUrl}
            download={`cadence-${take.voiceLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${take.id.slice(0, 6)}.wav`}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download WAV
          </a>
        )}
      </div>

      {isGenerating ? (
        <div className="py-8" aria-live="polite">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
            <span>Synthesizing 24 kHz audio...</span>
            <span className="font-mono tabular-nums">WAV</span>
          </div>
          <div className="grid grid-cols-12 gap-1.5 h-16 items-end">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="h-8 rounded-sm bg-slate-100 animate-pulse"
                style={{ height: `${30 + ((i * 19) % 60)}%` }}
              />
            ))}
          </div>
        </div>
      ) : !take ? (
        <div className="py-8 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500">
            <Volume2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-slate-900">
            Ready to synthesize
          </p>
          <p className="mt-1 text-xs text-slate-500 max-w-xs mx-auto">
            Write a script on the left and press Generate Voice, or load a sample take to test immediately.
          </p>
          <button
            type="button"
            onClick={onLoadQuickSample}
            className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            Load Sample Script
          </button>
        </div>
      ) : (
        <div className="pt-5">
          {objectUrl && (
            <audio
              ref={audioRef}
              src={objectUrl}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              onLoadedMetadata={(e) => {
                if (Number.isFinite(e.currentTarget.duration)) {
                  setDuration(e.currentTarget.duration);
                }
              }}
              onEnded={() => setIsPlaying(false)}
              preload="metadata"
            />
          )}

          <p
            dir={getLanguageOption(take.language).direction}
            className={`text-sm text-slate-700 line-clamp-2 mb-4 ${
              getLanguageOption(take.language).direction === 'rtl' ? 'text-right' : ''
            }`}
          >
            {take.scriptPreview}
          </p>

          {/* Interactive waveform scrubber */}
          <div
            role="slider"
            tabIndex={0}
            aria-label="Audio playback position"
            aria-valuemin={0}
            aria-valuemax={Math.round(effectiveDuration)}
            aria-valuenow={Math.round(currentTime)}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = (e.clientX - rect.left) / rect.width;
              handleSeek(ratio);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') {
                handleSeek(progressRatio + 0.05);
              } else if (e.key === 'ArrowLeft') {
                handleSeek(progressRatio - 0.05);
              }
            }}
            className="flex h-16 cursor-pointer items-center gap-[3px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            {take.peaks.map((peak, idx) => {
              const barRatio = idx / take.peaks.length;
              const isActive = barRatio <= progressRatio;
              return (
                <div
                  key={idx}
                  className={`flex-1 rounded-xs transition-colors ${
                    isActive ? 'bg-[#2563EB]' : 'bg-slate-300'
                  }`}
                  style={{ height: `${Math.max(12, Math.round(peak * 100))}%` }}
                />
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    Play
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleRestart}
                aria-label="Restart audio"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>

              <span className="ml-1 font-mono text-xs text-slate-600 tabular-nums">
                {formatDuration(currentTime)} / {formatDuration(effectiveDuration)}
              </span>
            </div>

            <div
              role="group"
              aria-label="Playback speed"
              className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {SPEED_OPTIONS.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setPlaybackRate(rate)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    playbackRate === rate
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>

          {take.styleSummary && (
            <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
              Direction: {take.styleSummary}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
