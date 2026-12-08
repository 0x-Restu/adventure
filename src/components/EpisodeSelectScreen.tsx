import { useState } from 'react';
import {
  ArrowLeft,
  Music,
  Settings,
  UserCog,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { EPISODES } from '../data/episodes';
import { useGameAudio } from '../hooks/useGameAudio';
import { getMissionUnlockStatus } from '../services/episodeRecord';
import { MissionResult, ParticipantProfile } from '../types/game';
import { SeamlessStageFrame } from './SeamlessStageFrame';

interface EpisodeSelectScreenProps {
  profile: ParticipantProfile | null;
  results: MissionResult[];
  onSelectEpisode: (episodeId: number) => void;
  onEditProfile: () => void;
  onBackToHome: () => void;
}

const STAGE_BG_IMAGE_PATH =
  '/assets/aistudio/Gemini_Generated_Image_yfaep0yfaep0yfae_28d808ac.webp';
const STAGE_ASPECT_RATIO = 3168 / 1344;

const EPISODE_BADGE_IMAGES: Record<number, string> = {
  1: '/assets/episodes/episode-1.webp',
  2: '/assets/episodes/episode-2.webp',
  3: '/assets/episodes/episode-3.webp',
  4: '/assets/episodes/episode-4.webp',
  5: '/assets/episodes/episode-5.webp',
  6: '/assets/episodes/episode-6.webp',
};

export function EpisodeSelectScreen({
  profile,
  results,
  onSelectEpisode,
  onEditProfile,
  onBackToHome,
}: EpisodeSelectScreenProps) {
  const { musicOn, sfxOn, toggleMusic, toggleSfx, play } = useGameAudio();
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <>
      <SeamlessStageFrame
        bgImage={STAGE_BG_IMAGE_PATH}
        stageRatio={STAGE_ASPECT_RATIO}
        fitMode="cover-landscape"
        hudChildren={
          <div
            className="absolute flex items-center justify-between"
            style={{
              top: 'max(3.5%, calc(2% + env(safe-area-inset-top)))',
              left: 'max(4%, calc(2.5% + env(safe-area-inset-left)))',
              right: 'max(4%, calc(2.5% + env(safe-area-inset-right)))',
            }}
          >
            <button
              type="button"
              onClick={() => {
                play('click');
                onBackToHome();
              }}
              aria-label="Beranda"
              style={{
                height: 'clamp(26px, 13.5cqmin, 60px)',
                padding: '0 clamp(12px, 4.2cqmin, 28px)',
                gap: 'clamp(5px, 1.8cqmin, 12px)',
                fontSize: 'clamp(11px, 4.4cqmin, 21px)',
                borderWidth: 'max(2px, 0.55cqmin)',
                borderColor: '#FFF3C4',
                boxShadow:
                  '0 max(3.5px, 0.85cqmin) 0 #3b0764, 0 8px 16px rgba(15, 23, 42, 0.38), inset 0 2px 0 rgba(255, 255, 255, 0.32)',
              }}
              className="font-display box-border inline-flex items-center justify-center rounded-full border-solid bg-gradient-to-b from-violet-500 via-violet-600 to-purple-800 font-extrabold tracking-wide text-white transition-all hover:brightness-110 active:translate-y-[2px] whitespace-nowrap"
            >
              <ArrowLeft
                style={{
                  width: 'clamp(13px, 4.8cqmin, 24px)',
                  height: 'clamp(13px, 4.8cqmin, 24px)',
                }}
                className="shrink-0"
                aria-hidden="true"
              />
              <span className="leading-none">Beranda</span>
            </button>

            <button
              type="button"
              onClick={() => {
                play('click');
                setSettingsOpen(true);
              }}
              aria-label="Pengaturan"
              title="Pengaturan"
              style={{
                width: 'clamp(26px, 13.5cqmin, 60px)',
                height: 'clamp(26px, 13.5cqmin, 60px)',
                borderWidth: 'max(2px, 0.55cqmin)',
                borderColor: '#FFF3C4',
                boxShadow:
                  '0 max(3.5px, 0.85cqmin) 0 #3b0764, 0 8px 16px rgba(15, 23, 42, 0.38), inset 0 2px 0 rgba(255, 255, 255, 0.32)',
              }}
              className="box-border inline-flex items-center justify-center rounded-full border-solid bg-gradient-to-b from-violet-500 via-violet-600 to-purple-800 text-white transition-all hover:brightness-110 active:translate-y-[2px]"
            >
              <Settings
                style={{
                  width: 'clamp(15px, 6.2cqmin, 30px)',
                  height: 'clamp(15px, 6.2cqmin, 30px)',
                }}
                aria-hidden="true"
              />
            </button>
          </div>
        }
        stageChildren={
          <section id="episode-grid" aria-label="Daftar 6 Episode Petualangan">
            {EPISODES.map((episode) => {
              const status = getMissionUnlockStatus(episode.id, results);
              const completedCount = (['M1', 'M2', 'M3', 'M4'] as const).filter(
                (m) => status[m].completed,
              ).length;
              const badgeSrc = EPISODE_BADGE_IMAGES[episode.id];

              return (
                <button
                  key={episode.id}
                  type="button"
                  onClick={() => {
                    play('whoosh');
                    onSelectEpisode(episode.id);
                  }}
                  aria-label={`${episode.code}: ${episode.title} (${completedCount}/4 Misi selesai)`}
                  className="group flex h-full w-full min-h-0 min-w-0 items-center justify-center transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-amber-300"
                >
                  <img
                    src={badgeSrc}
                    alt={`${episode.code}: ${episode.title}`}
                    draggable={false}
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    className="drop-shadow-[0_6px_12px_rgba(15,23,42,0.45)] select-none"
                  />
                </button>
              );
            })}
          </section>
        }
      />

      {/* Modal Pengaturan (Profil, Musik, Efek Suara) */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="episode-settings-title"
            className="w-full max-w-lg rounded-3xl border-2 border-amber-300 bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-violet-700">
                  <Settings className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2
                  id="episode-settings-title"
                  className="font-display text-base font-extrabold text-slate-900 sm:text-lg"
                >
                  Pengaturan
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  play('click');
                  setSettingsOpen(false);
                }}
                aria-label="Tutup pengaturan"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 active:scale-95"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {/* Info Peserta & Tombol Ubah Profil */}
              <div className="flex flex-col justify-between rounded-2xl border border-violet-200 bg-violet-50/80 p-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-violet-700">
                    Profil Peserta
                  </p>
                  <p className="mt-0.5 truncate text-sm font-extrabold text-slate-900">
                    {profile?.name || 'Pengguna'}
                  </p>
                  {profile?.className && (
                    <p className="text-xs font-semibold text-slate-600">
                      Kelas {profile.className}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    play('click');
                    setSettingsOpen(false);
                    onEditProfile();
                  }}
                  className="mt-2.5 inline-flex min-h-[38px] w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-3 text-xs font-bold text-white shadow-xs transition-all hover:bg-violet-800 active:scale-95 sm:text-sm"
                >
                  <UserCog className="h-4 w-4 text-amber-200" aria-hidden="true" />
                  <span>Ubah Profil</span>
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {/* Musik Latar */}
                <button
                  type="button"
                  onClick={() => toggleMusic()}
                  className="flex min-h-[44px] w-full flex-1 items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-left transition-colors hover:bg-slate-100 active:scale-[0.99]"
                >
                  <span className="flex items-center gap-2 text-xs font-bold text-slate-800 sm:text-sm">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full ${
                        musicOn
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      <Music className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    Musik Latar
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                      musicOn
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-300 text-slate-700'
                    }`}
                  >
                    {musicOn ? 'Aktif' : 'Nonaktif'}
                  </span>
                </button>

                {/* Efek Suara */}
                <button
                  type="button"
                  onClick={() => toggleSfx()}
                  className="flex min-h-[44px] w-full flex-1 items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-left transition-colors hover:bg-slate-100 active:scale-[0.99]"
                >
                  <span className="flex items-center gap-2 text-xs font-bold text-slate-800 sm:text-sm">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full ${
                        sfxOn
                          ? 'bg-sky-100 text-sky-700'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {sfxOn ? (
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </span>
                    Efek Suara
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                      sfxOn
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-300 text-slate-700'
                    }`}
                  >
                    {sfxOn ? 'Aktif' : 'Nonaktif'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
