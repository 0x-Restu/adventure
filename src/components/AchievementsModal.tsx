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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-4"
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
      <div className="w-full max-w-3xl rounded-3xl bg-white p-4 shadow-2xl sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="achievements-modal-title"
              className="font-display truncate text-lg font-extrabold text-slate-900 sm:text-xl"
            >
              Capaian Petualangan
            </h2>
            <p className="truncate text-xs text-slate-600">
              <span className="font-semibold text-slate-900">
                {profile?.name || 'Pengguna'}
              </span>
              {profile?.className ? ` · Kelas ${profile.className}` : ''}
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums font-bold text-emerald-700">
                {totalCompletedMissions}/24 Misi
              </span>
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums font-bold text-violet-700">
                {totalCompletedReflections}/6 Refleksi
              </span>
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums font-bold text-amber-700">
                {totalWrongAttempts} Salah
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              play('click');
              onClose();
            }}
            aria-label="Tutup capaian petualangan"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {EPISODES.map((ep) => {
            const status = getMissionUnlockStatus(ep.id, results);
            const doneCount = (['M1', 'M2', 'M3', 'M4'] as const).filter(
              (m) => status[m].completed,
            ).length;
            const refDone = status.Reflection.completed;

            return (
              <div
                key={ep.id}
                className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Trophy
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: ep.accentColor }}
                      aria-hidden="true"
                    />
                    <span className="font-display truncate text-xs font-bold text-slate-900 sm:text-sm">
                      {ep.code}: {ep.shortTitle}
                    </span>
                  </div>
                  <p className="tabular-nums mt-0.5 text-[11px] text-slate-600">
                    {doneCount}/4 Misi · {refDone ? 'Refleksi Selesai' : 'Refleksi Belum'}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      play('click');
                      onOpenEpisode(ep.id);
                    }}
                    className="inline-flex min-h-[34px] items-center justify-center rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                  >
                    Peta
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      play('click');
                      onDownloadReport(ep.id);
                    }}
                    aria-label={`Unduh PDF ${ep.code}`}
                    className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 whitespace-nowrap"
                  >
                    <FileDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>PDF</span>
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
