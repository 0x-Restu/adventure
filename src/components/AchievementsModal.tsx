import { FileDown, Trophy, X } from 'lucide-react';
import { EPISODES } from '../data/episodes';
import { useGameAudio } from '../hooks/useGameAudio';
import { getMissionUnlockStatus } from '../services/episodeRecord';
import { MissionResult, ParticipantProfile } from '../types/game';

interface AchievementsModalProps {
  open: boolean;
  profile: ParticipantProfile | null;
  results: MissionResult[];
  onClose: () => void;
  onDownloadReport: (episodeId: number) => void;
  onOpenEpisode: (episodeId: number) => void;
}

export function AchievementsModal({
  open,
  profile,
  results,
  onClose,
  onDownloadReport,
  onOpenEpisode,
}: AchievementsModalProps) {
  const { play } = useGameAudio();

  if (!open) return null;

  const totalCompletedMissions = EPISODES.reduce((sum, ep) => {
    const status = getMissionUnlockStatus(ep.id, results);
    return sum + (['M1', 'M2', 'M3', 'M4'] as const).filter((m) => status[m].completed).length;
  }, 0);

  const totalCompletedReflections = EPISODES.reduce((sum, ep) => {
    const status = getMissionUnlockStatus(ep.id, results);
    return sum + (status.Reflection.completed ? 1 : 0);
  }, 0);

  const totalWrongAttempts = results.reduce(
    (sum, rec) => sum + (rec.wrongAnswers?.length ?? 0),
    0,
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="achievements-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          play('click');
          onClose();
        }
      }}
    >
      <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl safe-pb">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-wider text-amber-700 uppercase">
              Capaian Petualangan
            </p>
            <h2
              id="achievements-modal-title"
              className="font-display mt-1 text-2xl font-extrabold text-slate-900"
            >
              Ringkasan Progres Belajar
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Peserta:{' '}
              <span className="font-semibold text-slate-900">
                {profile?.name || 'Pengguna (belum diisi)'}
              </span>
              {profile?.className ? ` · Kelas ${profile.className}` : ''}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              play('click');
              onClose();
            }}
            aria-label="Tutup capaian petualangan"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Summary Metrics */}
        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-center">
            <p className="tabular-nums font-display text-2xl font-extrabold text-emerald-800">
              {totalCompletedMissions}/24
            </p>
            <p className="mt-0.5 text-xs font-semibold text-emerald-900">Misi Selesai</p>
          </div>

          <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-3.5 text-center">
            <p className="tabular-nums font-display text-2xl font-extrabold text-violet-800">
              {totalCompletedReflections}/6
            </p>
            <p className="mt-0.5 text-xs font-semibold text-violet-900">Refleksi</p>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 text-center">
            <p className="tabular-nums font-display text-2xl font-extrabold text-amber-800">
              {totalWrongAttempts}
            </p>
            <p className="mt-0.5 text-xs font-semibold text-amber-900">Catatan Salah</p>
          </div>
        </div>

        {/* Per-Episode Rows */}
        <div className="mt-5 divide-y divide-slate-200/80 rounded-2xl border border-slate-200">
          {EPISODES.map((ep) => {
            const status = getMissionUnlockStatus(ep.id, results);
            const doneCount = (['M1', 'M2', 'M3', 'M4'] as const).filter(
              (m) => status[m].completed,
            ).length;
            const refDone = status.Reflection.completed;
            const epWrongCount = results
              .filter((r) => r.episode === ep.id)
              .reduce((sum, r) => sum + (r.wrongAnswers?.length ?? 0), 0);

            return (
              <div
                key={ep.id}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Trophy
                      className="h-4 w-4 shrink-0"
                      style={{ color: ep.accentColor }}
                      aria-hidden="true"
                    />
                    <span className="font-display text-sm font-bold text-slate-900 truncate">
                      {ep.code}: {ep.shortTitle}
                    </span>
                  </div>
                  <p className="tabular-nums mt-1 text-xs text-slate-600">
                    {doneCount}/4 Misi · {refDone ? 'Refleksi Selesai' : 'Refleksi Belum'} ·{' '}
                    {epWrongCount} percobaan salah
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      play('click');
                      onOpenEpisode(ep.id);
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                  >
                    Peta Misi
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      play('click');
                      onDownloadReport(ep.id);
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-xs font-bold text-emerald-800 hover:bg-emerald-100 whitespace-nowrap"
                  >
                    <FileDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Unduh PDF</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
