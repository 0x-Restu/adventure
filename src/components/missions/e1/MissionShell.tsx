import React from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, RotateCcw } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';

interface MissionShellProps {
  missionBadge: string;
  missionTitle: string;
  stageLabel: string;
  stageTip?: string;
  sceneLabel: string;
  progressLabel: string;
  progressPercent: number;
  kicker: string;
  title: string;
  description: string;
  feedback?: {
    message: string;
    isSuccess: boolean;
  } | null;
  actionLabel: string;
  actionDisabled?: boolean;
  onAction: () => void;
  onRestart: () => void;
  onBackToMap?: () => void;
  showBackToMapButton?: boolean;
  stageContent: React.ReactNode;
  panelExtras?: React.ReactNode;
}

export function MissionShell({
  missionBadge,
  missionTitle,
  stageLabel,
  stageTip,
  sceneLabel,
  progressLabel,
  progressPercent,
  kicker,
  title,
  description,
  feedback,
  actionLabel,
  actionDisabled = false,
  onAction,
  onRestart,
  onBackToMap,
  showBackToMapButton = false,
  stageContent,
  panelExtras,
}: MissionShellProps) {
  const { play } = useGameAudio();

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-6xl flex-col gap-2 safe-px py-1.5 sm:gap-3 sm:px-5 sm:py-2.5">
      {/* Slim Single-Line Mission Strip */}
      <section className="flex shrink-0 items-center justify-between gap-2 rounded-2xl border border-white/80 bg-white/95 px-3 py-1.5 shadow-sm backdrop-blur-sm sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 rounded-lg bg-violet-100 px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-violet-800 uppercase sm:text-[11px]">
            {missionBadge}
          </span>
          <h2 className="font-display truncate text-sm font-extrabold text-slate-900 sm:text-base">
            {missionTitle}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            play('click');
            onRestart();
          }}
          className="inline-flex min-h-[34px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-bold text-slate-700 transition-all hover:bg-slate-100 active:scale-95 whitespace-nowrap sm:min-h-[38px] sm:px-3"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ulangi</span>
        </button>
      </section>

      {/* Main Responsive Two-Column Game Layout (Landscape & Desktop 2-col, Zero Scroll) */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 sm:gap-3 [@media(orientation:landscape)]:grid-cols-12 lg:grid-cols-12">
        {/* Interactive Visual Stage */}
        <section
          aria-label={`Papan interaktif ${missionTitle}`}
          className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-white/85 bg-white/95 shadow-md backdrop-blur-sm [@media(orientation:landscape)]:col-span-7 lg:col-span-7"
        >
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/90 px-3 py-1.5 sm:px-4">
            <span className="font-display truncate text-[11px] font-extrabold tracking-wide text-emerald-800 uppercase sm:text-xs">
              {stageLabel}
            </span>
            {stageTip && (
              <span className="hidden truncate text-[11px] font-semibold text-slate-500 sm:inline">
                {stageTip}
              </span>
            )}
          </div>

          <div className="mission-stage-fit flex min-h-0 flex-1 flex-col justify-center overflow-hidden p-2 sm:p-3.5">
            {stageContent}
          </div>
        </section>

        {/* Mission Control & Instruction Card */}
        <aside
          aria-live="polite"
          className="flex min-h-0 flex-col justify-between gap-1.5 overflow-hidden rounded-2xl border border-white/85 bg-white/95 p-2.5 shadow-md backdrop-blur-sm sm:gap-2.5 sm:p-4 [@media(orientation:landscape)]:col-span-5 lg:col-span-5"
        >
          <div className="flex min-h-0 flex-col gap-1.5 sm:gap-2">
            <div className="shrink-0">
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-600">
                <span className="truncate">{sceneLabel}</span>
                <span className="shrink-0 tabular-nums text-sky-700">{progressLabel}</span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 sm:h-2">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
                />
              </div>
            </div>

            <div className="min-h-0">
              <p className="text-[10px] font-extrabold tracking-wider text-amber-700 uppercase sm:text-[11px]">
                {kicker}
              </p>
              <h3 className="font-display mt-0.5 text-sm font-extrabold leading-tight text-slate-900 sm:text-base">
                {title}
              </h3>
              <p className="mt-1 text-xs leading-snug text-slate-700 sm:text-sm sm:leading-relaxed">
                {description}
              </p>
            </div>

            {panelExtras && <div className="min-h-0">{panelExtras}</div>}

            {feedback && feedback.message && (
              <div
                role="status"
                className={`flex items-start gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-semibold leading-snug sm:px-3 sm:py-2 ${
                  feedback.isSuccess
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-rose-200 bg-rose-50 text-rose-900'
                }`}
              >
                {feedback.isSuccess ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                ) : (
                  <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-700" aria-hidden="true" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2 pt-0.5">
            {showBackToMapButton && onBackToMap && (
              <button
                type="button"
                onClick={() => {
                  play('click');
                  onBackToMap();
                }}
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 transition-all hover:bg-slate-100 active:scale-[0.98] sm:min-h-[44px]"
              >
                Peta Misi
              </button>
            )}

            <button
              type="button"
              disabled={actionDisabled}
              onClick={onAction}
              className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-extrabold transition-all whitespace-nowrap sm:min-h-[44px] sm:text-sm ${
                actionDisabled
                  ? 'cursor-not-allowed bg-slate-200 text-slate-500'
                  : 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 active:scale-[0.98]'
              }`}
            >
              <span>{actionLabel}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
