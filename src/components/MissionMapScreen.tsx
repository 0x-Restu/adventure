import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  FileDown,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import { useGameAudio } from '../hooks/useGameAudio';
import { getMissionUnlockStatus } from '../services/episodeRecord';
import { EpisodeMeta, MissionId, MissionMeta, MissionResult } from '../types/game';
import { EpisodeMapworld, isMapworldEpisode } from './EpisodeMapworld';
import { EpisodeVisual } from './EpisodeIllustration';

interface MissionMapScreenProps {
  episode: EpisodeMeta;
  results: MissionResult[];
  onBackToEpisodes?: () => void;
  onDownloadReport: (episodeId: number) => void;
  onLaunchMission?: (missionId: MissionId) => void;
  onSimulateComplete: (episodeId: number, missionId: MissionId) => void;
  onSimulateWrongAttempt: (episodeId: number, missionId: MissionId) => void;
  onNotifyLocked: (message: string) => void;
}

export function MissionMapScreen({
  episode,
  results,
  onBackToEpisodes,
  onDownloadReport,
  onLaunchMission,
  onSimulateComplete,
  onSimulateWrongAttempt,
  onNotifyLocked,
}: MissionMapScreenProps) {
  const { play, setTheme } = useGameAudio();
  const [activeMission, setActiveMission] = useState<MissionMeta | null>(null);

  const unlockStatus = getMissionUnlockStatus(episode.id, results);
  const completedMissionsCount = (['M1', 'M2', 'M3', 'M4'] as const).filter(
    (id) => unlockStatus[id].completed,
  ).length;
  const reflectionCompleted = unlockStatus.Reflection.completed;

  useEffect(() => {
    if (activeMission?.isReflection) {
      setTheme('calm');
    } else {
      setTheme('adventure');
    }
    return () => {
      setTheme('adventure');
    };
  }, [activeMission, setTheme]);

  if (isMapworldEpisode(episode.id)) {
    return (
      <EpisodeMapworld
        episode={episode}
        results={results}
        onBackToEpisodes={onBackToEpisodes ?? (() => {})}
        onDownloadReport={onDownloadReport}
        onLaunchMission={onLaunchMission}
        onNotifyLocked={onNotifyLocked}
      />
    );
  }

  const handleNodeClick = (mission: MissionMeta) => {
    const state = unlockStatus[mission.id];
    if (!state.unlocked) {
      play('wrong');
      const message = mission.isReflection
        ? 'Selesaikan Misi 1 hingga Misi 4 terlebih dahulu untuk membuka Ruang Refleksi.'
        : 'Selesaikan misi sebelumnya untuk membuka misi ini.';
      onNotifyLocked(message);
      return;
    }
    if (onLaunchMission) {
      onLaunchMission(mission.id);
      return;
    }
    play('click');
    setActiveMission(mission);
  };

  const activeState = activeMission ? unlockStatus[activeMission.id] : null;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 safe-px py-4 sm:gap-5 sm:px-6 sm:py-6">
      {/* Episode Overview Banner */}
      <section className="rounded-3xl border border-white/80 bg-white/95 p-4 shadow-md backdrop-blur-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5 sm:gap-4">
            <div
              className="flex h-16 w-20 shrink-0 items-center justify-center rounded-2xl border"
              style={{
                backgroundColor: episode.accentBg,
                borderColor: episode.accentBorder,
              }}
            >
              <EpisodeVisual kind={episode.illustrationKey} className="h-12 w-16" />
            </div>

            <div>
              <p
                className="font-display text-xs font-extrabold tracking-wider uppercase sm:text-sm"
                style={{ color: episode.accentColor }}
              >
                {episode.code} · Peta Misi
              </p>
              <h2 className="font-display mt-0.5 text-lg font-extrabold text-slate-900 sm:text-2xl">
                {episode.title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">{episode.description}</p>
              <p className="tabular-nums mt-1.5 text-xs font-semibold text-slate-500">
                {completedMissionsCount} dari 4 Misi selesai ·{' '}
                {reflectionCompleted ? 'Ruang Refleksi selesai' : 'Ruang Refleksi belum selesai'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              play('click');
              onDownloadReport(episode.id);
            }}
            className="episode-record-download inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 text-sm font-bold text-emerald-800 transition-all hover:bg-emerald-100 active:scale-[0.98] whitespace-nowrap shrink-0"
          >
            <FileDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Unduh Hasil Episode {episode.id}</span>
          </button>
        </div>
      </section>

      {/* Adventure Mission Map */}
      <section
        aria-label={`Peta perjalanan ${episode.code}`}
        className="relative rounded-3xl border border-white/80 bg-white/90 p-4 shadow-md backdrop-blur-sm sm:p-7"
      >
        <div className="mb-4 flex items-center justify-between gap-4 border-b border-slate-200/70 pb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <Compass className="h-4 w-4 text-sky-700" aria-hidden="true" />
            <span>Jalur Petualangan (4 Misi + 1 Ruang Refleksi)</span>
          </div>
          <span className="tabular-nums text-xs font-semibold text-slate-500">
            {completedMissionsCount}/4 Misi
          </span>
        </div>

        <ol className="relative flex flex-col gap-3.5">
          {episode.missions.map((mission, idx) => {
            const state = unlockStatus[mission.id];
            const isReflection = Boolean(mission.isReflection);
            const isCompleted = state.completed;
            const isUnlocked = state.unlocked;
            const wrongCount = state.result?.wrongAnswers?.length ?? 0;

            return (
              <li
                key={mission.id}
                className={`relative flex items-stretch gap-3 sm:gap-5 ${
                  idx % 2 === 1 ? 'md:pl-10' : 'md:pr-10'
                }`}
              >
                {idx < episode.missions.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-6 top-14 h-[calc(100%-2.25rem)] w-0.5 sm:left-7 ${
                      isCompleted ? 'bg-emerald-400' : 'bg-slate-200'
                    }`}
                  />
                )}

                <div className="relative z-10 flex shrink-0 flex-col items-center pt-3">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 text-sm font-extrabold shadow-xs sm:h-14 sm:w-14 ${
                      isCompleted
                        ? 'border-emerald-500 bg-emerald-500 text-white'
                        : isUnlocked
                          ? isReflection
                            ? 'border-violet-500 bg-violet-600 text-white'
                            : 'border-sky-500 bg-sky-600 text-white'
                          : 'border-slate-300 bg-slate-100 text-slate-400'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                    ) : !isUnlocked ? (
                      <Lock className="h-5 w-5" aria-hidden="true" />
                    ) : isReflection ? (
                      <Sparkles className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <span className="tabular-nums font-display text-base">{mission.order}</span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleNodeClick(mission)}
                  aria-disabled={!isUnlocked}
                  className={`flex flex-1 flex-col justify-between gap-3 rounded-2xl border p-4 text-left transition-all sm:flex-row sm:items-center sm:p-5 ${
                    isCompleted
                      ? 'border-emerald-200 bg-white hover:border-emerald-300 hover:shadow-sm active:scale-[0.99]'
                      : isUnlocked
                        ? isReflection
                          ? 'border-violet-200 bg-violet-50/70 hover:border-violet-300 hover:bg-violet-50 active:scale-[0.99]'
                          : 'border-sky-200 bg-white hover:border-sky-400 hover:shadow-sm active:scale-[0.99]'
                        : 'cursor-not-allowed border-slate-200/80 bg-slate-50/90 opacity-80'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold">
                      <span
                        className={
                          isCompleted
                            ? 'text-emerald-700'
                            : isUnlocked
                              ? isReflection
                                ? 'text-violet-700'
                                : 'text-sky-700'
                              : 'text-slate-500'
                        }
                      >
                        {mission.label}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span
                        className={
                          isCompleted
                            ? 'text-emerald-700'
                            : isUnlocked
                              ? 'text-slate-600'
                              : 'text-slate-500'
                        }
                      >
                        {isCompleted ? 'Selesai' : isUnlocked ? 'Tersedia' : 'Terkunci'}
                      </span>
                      {state.result?.score !== null && state.result?.score !== undefined && (
                        <>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="tabular-nums text-amber-700">
                            Skor {state.result.score}
                          </span>
                        </>
                      )}
                      {wrongCount > 0 && (
                        <>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="tabular-nums text-rose-700">
                            {wrongCount} catatan salah
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="font-display mt-1 text-base font-bold text-slate-900 sm:text-lg">
                      {mission.title}
                    </h3>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-600">
                      {mission.focus}
                    </p>
                  </div>

                  <span
                    className={`inline-flex min-h-[44px] items-center justify-center rounded-xl px-4 text-sm font-bold whitespace-nowrap shrink-0 ${
                      isCompleted
                        ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                        : isUnlocked
                          ? isReflection
                            ? 'bg-violet-600 text-white'
                            : 'bg-sky-600 text-white'
                          : 'bg-slate-200/70 text-slate-500'
                    }`}
                  >
                    {isCompleted
                      ? onLaunchMission
                        ? 'Main Lagi'
                        : 'Tinjau'
                      : isUnlocked
                        ? onLaunchMission
                          ? 'Mulai'
                          : 'Buka'
                        : 'Terkunci'}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {activeMission && activeState && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mission-preview-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              play('click');
              setActiveMission(null);
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-3xl safe-pb">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" />

            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-wider text-sky-700 uppercase">
                  {episode.code} · {activeMission.label}
                </p>
                <h3
                  id="mission-preview-title"
                  className="font-display mt-1 text-xl font-extrabold text-slate-900"
                >
                  {activeMission.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => {
                  play('click');
                  setActiveMission(null);
                }}
                aria-label="Tutup pratinjau misi"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              {activeMission.focus}
            </p>

            <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-950">
              <p className="font-semibold">
                {activeMission.isReflection
                  ? 'Ruang Refleksi · Mode Audio Tenang Aktif'
                  : `${episode.code} · ${activeMission.label}`}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-900/90">
                {activeMission.isReflection
                  ? 'Saat membuka Ruang Refleksi, musik latar otomatis beralih ke tema tenang (calm) tanpa terputus.'
                  : 'Selesaikan setiap langkah tantangan pada misi ini untuk membuka tahapan berikutnya.'}
              </p>
            </div>

            <div className="mt-5 border-t border-slate-200 pt-4">
              <p className="text-xs font-semibold text-slate-500">
                Pencatatan Progres &amp; Pembukaan Peta:
              </p>
              <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    play('wrong');
                    onSimulateWrongAttempt(episode.id, activeMission.id);
                  }}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-800 transition-colors hover:bg-rose-100 active:scale-[0.98]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Catat Percobaan Salah</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    play('complete');
                    onSimulateComplete(episode.id, activeMission.id);
                    setActiveMission(null);
                  }}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white transition-colors hover:bg-emerald-700 active:scale-[0.98]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {activeState.completed ? 'Perbarui Selesai (100)' : 'Tandai Selesai (Skor 100)'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
