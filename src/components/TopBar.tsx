import { ArrowLeft, Compass, Music, Volume2, VolumeX } from 'lucide-react';
import { useGameAudio } from '../hooks/useGameAudio';
import { ParticipantProfile } from '../types/game';
import { TransparentLogoImage } from './EpisodeIllustration';

const EXPLORER_BADGE_PATH = '/assets/aistudio/image_ac053ff6.png';

interface TopBarProps {
  title: string;
  transparent?: boolean;
  onBack?: () => void;
  backLabel?: string;
  profile: ParticipantProfile | null;
  onOpenProfile: () => void;
}

export function TopBar({
  title,
  transparent = false,
  onBack,
  backLabel = 'Kembali',
  profile,
  onOpenProfile,
}: TopBarProps) {
  const { musicOn, sfxOn, toggleMusic, toggleSfx, play } = useGameAudio();

  return (
    <header
      className={`sticky top-0 z-30 safe-pt transition-colors ${
        transparent
          ? 'bg-transparent'
          : 'border-b border-sky-200/70 bg-white/85 backdrop-blur-md shadow-xs'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 safe-px sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          {onBack ? (
            <button
              type="button"
              onClick={() => {
                play('click');
                onBack();
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-white bg-violet-700 px-3.5 text-sm font-bold text-white shadow-md transition-all hover:bg-violet-800 active:scale-95 whitespace-nowrap shrink-0"
              aria-label={backLabel}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{backLabel}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                play('click');
                onOpenProfile();
              }}
              className="inline-flex min-h-[46px] max-w-[235px] sm:max-w-[290px] items-center gap-2 rounded-full border-2 border-amber-300 bg-gradient-to-r from-violet-800 to-purple-700 py-0.5 pl-0.5 pr-4 text-left text-xs font-bold text-white shadow-md transition-all hover:from-violet-700 hover:to-purple-600 active:scale-95 sm:text-sm"
              aria-label="Profil peserta"
            >
              <TransparentLogoImage
                src={EXPLORER_BADGE_PATH}
                alt=""
                stripBorderPad={0}
                className="h-10 w-10 shrink-0 sm:h-11 sm:w-11"
                fallback={
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                    <Compass className="h-5 w-5" aria-hidden="true" />
                  </span>
                }
              />
              <span className="truncate leading-tight">
                {profile?.name ? profile.name : 'Petualang Matematika'}
              </span>
            </button>
          )}
        </div>

        {!transparent && (
          <h1 className="font-display truncate text-center text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
            {title}
          </h1>
        )}

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => toggleMusic()}
            aria-label={musicOn ? 'Matikan musik latar' : 'Nyalakan musik latar'}
            title={musicOn ? 'Musik latar: Aktif' : 'Musik latar: Nonaktif'}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-white shadow-md transition-all active:scale-95 ${
              musicOn
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-slate-600/90 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <Music className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => toggleSfx()}
            aria-label={sfxOn ? 'Matikan efek suara' : 'Nyalakan efek suara'}
            title={sfxOn ? 'Efek suara: Aktif' : 'Efek suara: Nonaktif'}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-white shadow-md transition-all active:scale-95 ${
              sfxOn
                ? 'bg-sky-600 text-white hover:bg-sky-700'
                : 'bg-slate-600/90 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {sfxOn ? (
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
