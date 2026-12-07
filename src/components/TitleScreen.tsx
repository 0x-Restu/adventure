import { BookOpen, Play, Trophy } from 'lucide-react';
import { useGameAudio } from '../hooks/useGameAudio';
import { ParticipantProfile } from '../types/game';
import { TransparentLogoImage } from './EpisodeIllustration';

const LOGO_IMAGE_PATH = '/assets/aistudio/image_c5095af6.png';

interface TitleScreenProps {
  profile: ParticipantProfile | null;
  totalCompletedMissions: number;
  totalMissions: number;
  onStartAdventure: () => void;
  onOpenGuide: () => void;
  onOpenAchievements: () => void;
}

export function TitleScreen({
  profile,
  totalCompletedMissions,
  totalMissions,
  onStartAdventure,
  onOpenGuide,
  onOpenAchievements,
}: TitleScreenProps) {
  const { play } = useGameAudio();

  return (
    <div className="mx-auto flex h-full w-full max-w-4xl flex-col items-center justify-start overflow-hidden safe-px pt-1 pb-2 sm:pt-0 sm:pb-4 [@media(max-height:520px)]:pt-0 [@media(max-height:520px)]:pb-1">
      <div className="flex w-full flex-col items-center text-center sm:-mt-5 md:-mt-7 [@media(max-height:520px)]:-mt-7">
        <TransparentLogoImage
          src={LOGO_IMAGE_PATH}
          alt="Fraction Adventure — Petualangan Pecahan dan Desimal: Eksplorasi, Pahami, Selesaikan"
          className="h-auto w-full max-w-[300px] sm:max-w-[440px] md:max-w-[500px] [@media(max-height:700px)]:max-w-[270px] [@media(max-height:520px)]:max-w-[235px] [@media(max-height:400px)]:max-w-[195px]"
        />

        {profile?.name && (
          <p className="mt-1.5 rounded-full bg-slate-900/70 px-4 py-1 text-xs font-semibold text-white backdrop-blur-xs sm:text-sm [@media(max-height:520px)]:mt-1 [@media(max-height:520px)]:py-0.5 [@media(max-height:520px)]:text-[11px]">
            <span>{profile.name}</span>
            {profile.className ? ` · Kelas ${profile.className}` : ''}
            <span aria-hidden="true"> · </span>
            <span className="tabular-nums text-emerald-300">
              {totalCompletedMissions}/{totalMissions} misi selesai
            </span>
          </p>
        )}

        <div className="mt-3 flex w-full max-w-md flex-col gap-2.5 sm:mt-4 sm:gap-3 [@media(max-height:520px)]:mt-1.5 [@media(max-height:520px)]:max-w-lg [@media(max-height:520px)]:gap-1.5">
          <button
            id="open-episodes-button"
            type="button"
            onClick={() => {
              play('click');
              onStartAdventure();
            }}
            className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full border-2 border-white bg-gradient-to-b from-emerald-500 to-emerald-700 px-6 text-lg font-extrabold tracking-wide text-white shadow-[0_5px_0_#14532d,0_10px_20px_rgba(0,0,0,0.28)] transition-all hover:from-emerald-400 hover:to-emerald-600 active:translate-y-0.5 active:shadow-[0_2px_0_#14532d] sm:min-h-[58px] sm:text-xl [@media(max-height:520px)]:min-h-[42px] [@media(max-height:520px)]:text-base whitespace-nowrap"
          >
            <Play
              className="h-6 w-6 fill-current shrink-0 [@media(max-height:520px)]:h-5 [@media(max-height:520px)]:w-5"
              aria-hidden="true"
            />
            <span>MULAI PETUALANGAN</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 [@media(max-height:520px)]:gap-2">
            <button
              type="button"
              onClick={() => {
                play('click');
                onOpenGuide();
              }}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border-2 border-amber-300 bg-gradient-to-b from-violet-600 to-purple-800 px-3 text-xs font-bold text-white shadow-[0_4px_0_#4c1d95,0_8px_14px_rgba(0,0,0,0.22)] transition-all hover:from-violet-500 hover:to-purple-700 active:translate-y-0.5 active:shadow-[0_2px_0_#4c1d95] sm:min-h-[50px] sm:px-4 sm:text-sm [@media(max-height:520px)]:min-h-[40px] whitespace-nowrap"
            >
              <BookOpen className="h-4 w-4 shrink-0 text-amber-200" aria-hidden="true" />
              <span className="truncate">Panduan Permainan</span>
            </button>

            <button
              type="button"
              onClick={() => {
                play('click');
                onOpenAchievements();
              }}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border-2 border-amber-300 bg-gradient-to-b from-violet-600 to-purple-800 px-3 text-xs font-bold text-white shadow-[0_4px_0_#4c1d95,0_8px_14px_rgba(0,0,0,0.22)] transition-all hover:from-violet-500 hover:to-purple-700 active:translate-y-0.5 active:shadow-[0_2px_0_#4c1d95] sm:min-h-[50px] sm:px-4 sm:text-sm [@media(max-height:520px)]:min-h-[40px] whitespace-nowrap"
            >
              <Trophy className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              <span className="truncate">Capaian Petualangan</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
