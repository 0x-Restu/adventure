import React from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, RotateCcw } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';

interface MissionShellProps {
  missionBadge: string;
  missionTitle: string;
  missionSubtitle: string;
  stageLabel: string;
  stageTip: string;
  stageFooter?: string;
  sceneLabel: string;
  progressLabel: string;
  progressPercent: number;
  sceneIcon: string;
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
  tinyNote: string;
  stageContent: React.ReactNode;
  panelExtras?: React.ReactNode;
}

export function MissionShell({
  missionBadge,
  missionTitle,
  missionSubtitle,
  stageLabel,
  stageTip,
  stageFooter,
  sceneLabel,
  progressLabel,
  progressPercent,
  sceneIcon,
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
  tinyNote,
  stageContent,
  panelExtras,
}: MissionShellProps) {
  const { play } = useGameAudio();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 safe-px py-3 sm:gap-5 sm:px-6 sm:py-5">
      {/* Compact Mission Header */}
      <section className="flex flex-col justify-between gap-3 rounded-3xl border border-white/80 bg-white/95 p-4 shadow-md backdrop-blur-sm sm:flex-row sm:items-center sm:px-6">
        <div className="min-w-0">
          <p className="text-xs font-extrabold tracking-wider text-violet-700 uppercase">
            {missionBadge}
          </p>
          <h2 className="font-display mt-0.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
            {missionTitle}
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">{missionSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            play('click');
            onRestart();
          }}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 self-start rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-bold text-slate-700 transition-all hover:bg-slate-100 active:scale-95 sm:self-auto whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Ulangi misi</span>
        </button>
      </section>

      {/* Main Responsive Two-Column Game Layout (Portrait stacked, Landscape/Desktop 2-col) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start [@media(orientation:landscape)_and_(min-width:768px)]:grid-cols-12">
        {/* Interactive Visual Stage */}
        <section
          aria-label={`Papan interaktif ${missionTitle}`}
          className="flex flex-col overflow-hidden rounded-3xl border border-white/85 bg-white/95 shadow-md backdrop-blur-sm lg:col-span-7 [@media(orientation:landscape)_and_(min-width:768px)]:col-span-7"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/90 px-4 py-3 sm:px-5">
            <span className="font-display text-xs font-extrabold tracking-wide text-emerald-800 uppercase sm:text-sm">
              {stageLabel}
            </span>
            <span className="truncate text-xs font-semibold text-slate-600">{stageTip}</span>
          </div>

          <div className="p-3 sm:p-5">{stageContent}</div>

          {stageFooter && (
            <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 text-xs font-medium text-slate-600 sm:px-5">
              {stageFooter}
            </div>
          )}
        </section>

        {/* Mission Control & Instruction Card */}
        <aside
          aria-live="polite"
          className="flex flex-col gap-3.5 rounded-3xl border border-white/85 bg-white/95 p-4 shadow-md backdrop-blur-sm sm:p-6 lg:col-span-5 [@media(orientation:landscape)_and_(min-width:768px)]:col-span-5"
        >
          <div>
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-600">
              <span>{sceneLabel}</span>
              <span className="tabular-nums text-sky-700">{progressLabel}</span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
              />
            </div>
          </div>

          <div className="pt-1">
            <div className="flex items-center gap-2">
              <span className="text-2xl leading-none" aria-hidden="true">
                {sceneIcon}
              </span>
              <p className="text-xs font-extrabold tracking-wider text-amber-700 uppercase">
                {kicker}
              </p>
            </div>
            <h3 className="font-display mt-1.5 text-lg font-extrabold leading-snug text-slate-900 sm:text-xl">
              {title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{description}</p>
          </div>

          {panelExtras}

          {feedback && feedback.message && (
            <div
              role="status"
              className={`flex items-start gap-2.5 rounded-2xl border p-3.5 text-sm font-semibold ${
                feedback.isSuccess
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-rose-200 bg-rose-50 text-rose-900'
              }`}
            >
              {feedback.isSuccess ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              ) : (
                <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          <div className="mt-1 flex flex-col gap-2.5">
            <button
              type="button"
              disabled={actionDisabled}
              onClick={onAction}
              className={`inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl px-5 text-base font-extrabold transition-all whitespace-nowrap ${
                actionDisabled
                  ? 'cursor-not-allowed bg-slate-200 text-slate-500'
                  : 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 active:scale-[0.98]'
              }`}
            >
              <span>{actionLabel}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>

            {showBackToMapButton && onBackToMap && (
              <button
                type="button"
                onClick={() => {
                  play('click');
                  onBackToMap();
                }}
                className="inline-flex min-h-[46px] w-full items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-bold text-slate-700 transition-all hover:bg-slate-100 active:scale-[0.98]"
              >
                Kembali ke peta misi
              </button>
            )}
          </div>

          <p className="text-xs text-slate-500">{tinyNote}</p>
        </aside>
      </div>
    </div>
  );
}
