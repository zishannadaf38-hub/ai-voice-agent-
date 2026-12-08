import { Play, Trash2 } from 'lucide-react';
import { formatDuration, getLanguageOption } from '../lib/voiceStudio';
import { formatBytes } from '../lib/audioWaveform';
import { VoiceTake } from './AudioMonitor';

export type TakeFilter = 'all' | 'single' | 'dual';

interface TakeLibraryProps {
  takes: VoiceTake[];
  activeTakeId: string | null;
  filter: TakeFilter;
  onFilterChange: (filter: TakeFilter) => void;
  onSelectTake: (take: VoiceTake) => void;
  onDeleteTake: (id: string) => void;
}

export function TakeLibrary({
  takes,
  activeTakeId,
  filter,
  onFilterChange,
  onSelectTake,
  onDeleteTake,
}: TakeLibraryProps) {
  const filteredTakes = takes.filter((t) =>
    filter === 'all' ? true : t.mode === filter,
  );

  return (
    <section
      id="takes"
      aria-label="Recorded takes"
      className="rounded-xl border border-slate-200 bg-white p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-baseline gap-2">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Takes
          </h2>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {takes.length}
          </span>
        </div>

        <div
          role="group"
          aria-label="Filter takes by mode"
          className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          {(['all', 'single', 'dual'] as TakeFilter[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => onFilterChange(tab)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab === 'all' ? 'All' : tab === 'single' ? 'Single' : 'Dialogue'}
            </button>
          ))}
        </div>
      </div>

      {filteredTakes.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm text-slate-600">
            {takes.length === 0
              ? 'No takes recorded yet.'
              : 'No takes match this filter.'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {takes.length === 0
              ? 'Generated clips appear here for playback and WAV download.'
              : 'Switch the filter above to view your other takes.'}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {filteredTakes.map((take) => {
            const isSelected = take.id === activeTakeId;
            return (
              <li
                key={take.id}
                className={`flex items-start justify-between gap-3 py-3.5 transition-colors ${
                  isSelected ? 'bg-slate-50/80 -mx-3 px-3 rounded-lg' : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-900">
                      {take.voiceLabel}
                    </span>
                    {take.gender && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{take.gender === 'male' ? 'Male' : 'Female'}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{getLanguageOption(take.language).label}</span>
                    <span aria-hidden="true">·</span>
                    <span>{take.mode === 'dual' ? 'Dialogue' : 'Single'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatDuration(take.durationSeconds)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatBytes(take.byteLength)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-700 truncate">
                    {take.scriptPreview}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectTake(take)}
                    aria-label={`Load take ${take.voiceLabel}: ${take.scriptPreview.slice(0, 24)}`}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'border-[#2563EB] bg-[#2563EB]/5 text-[#2563EB]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    {isSelected ? 'Loaded' : 'Load'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteTake(take.id)}
                    aria-label={`Delete take ${take.voiceLabel}: ${take.scriptPreview.slice(0, 24)}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-slate-400 hover:border-slate-200 hover:bg-white hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
