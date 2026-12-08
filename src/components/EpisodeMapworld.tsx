import { useEffect } from 'react';
import { Check, FileDown, Lock, Play, Sparkles } from 'lucide-react';
import { useGameAudio } from '../hooks/useGameAudio';
import { getMissionUnlockStatus } from '../services/episodeRecord';
import { EpisodeMeta, MissionId, MissionMeta, MissionResult } from '../types/game';
import { SeamlessStageFrame, StageFitMode } from './SeamlessStageFrame';

interface EpisodeMapworldProps {
  episode: EpisodeMeta;
  results: MissionResult[];
  onBackToEpisodes: () => void;
  onDownloadReport: (episodeId: number) => void;
  onLaunchMission?: (missionId: MissionId) => void;
  onNotifyLocked: (message: string) => void;
}

const PETA_EPISODE_BTN_PATH =
  '/assets/aistudio/Gemini_Generated_Image_3d43r83d43r83d43_ed703fe1.webp';

interface LabelBox {
  top: string;
  left: string;
  width: string;
  height: string;
}

interface HotspotRect {
  missionId: MissionId;
  top: string;
  left: string;
  width: string;
  height: string;
  labelBox: LabelBox;
}

interface MapworldConfig {
  bgImage: string;
  stageRatio: number;
  fitMode?: StageFitMode;
  startLabel: string;
  reflectionLockMessage: string;
  hotspots: HotspotRect[];
}

export const MAPWORLD_CONFIGS: Record<number, MapworldConfig> = {
  1: {
    bgImage: '/assets/aistudio/Gemini_Generated_Image_lwyc6hlwyc6hlwyc_07b4c96e.webp',
    stageRatio: 3168 / 1344,
    fitMode: 'cover-landscape',
    startLabel: 'MULAI EPISODE 1',
    reflectionLockMessage:
      'Selesaikan Misi 1 hingga Misi 4 terlebih dahulu untuk membuka The Knowledge Chamber.',
    hotspots: [
      {
        missionId: 'M1',
        top: '18.5%',
        left: '20.5%',
        width: '15%',
        height: '29.5%',
        labelBox: { top: '69%', left: '16%', width: '74%', height: '27%' },
      },
      {
        missionId: 'M2',
        top: '24%',
        left: '42%',
        width: '15.5%',
        height: '23%',
        labelBox: { top: '61%', left: '13%', width: '74%', height: '36%' },
      },
      {
        missionId: 'M3',
        top: '17.5%',
        left: '60.5%',
        width: '15.5%',
        height: '30.5%',
        labelBox: { top: '70%', left: '3%', width: '84%', height: '28%' },
      },
      {
        missionId: 'M4',
        top: '46.5%',
        left: '28.5%',
        width: '16.5%',
        height: '29.5%',
        labelBox: { top: '69%', left: '15%', width: '79%', height: '29%' },
      },
      {
        missionId: 'Reflection',
        top: '48%',
        left: '57%',
        width: '16.5%',
        height: '28.5%',
        labelBox: { top: '67%', left: '6%', width: '85%', height: '31%' },
      },
    ],
  },
  2: {
    bgImage: '/assets/aistudio/Gemini_Generated_Image_ikxnrwikxnrwikxn_3ca71787.webp',
    stageRatio: 2986 / 1280,
    fitMode: 'cover-landscape',
    startLabel: 'MULAI EPISODE 2',
    reflectionLockMessage:
      'Selesaikan Misi 1 hingga Misi 4 terlebih dahulu untuk membuka The Chamber of Measured Wisdom.',
    hotspots: [
      {
        missionId: 'M1',
        top: '15%',
        left: '15%',
        width: '19.5%',
        height: '36%',
        labelBox: { top: '80.3%', left: '19.5%', width: '73.3%', height: '16.1%' },
      },
      {
        missionId: 'M2',
        top: '20%',
        left: '39%',
        width: '19%',
        height: '31%',
        labelBox: { top: '77.1%', left: '14.2%', width: '74.7%', height: '19%' },
      },
      {
        missionId: 'M3',
        top: '15%',
        left: '62%',
        width: '19.5%',
        height: '36.5%',
        labelBox: { top: '71.8%', left: '13.3%', width: '69.7%', height: '25.8%' },
      },
      {
        missionId: 'M4',
        top: '52%',
        left: '20.5%',
        width: '21%',
        height: '33%',
        labelBox: { top: '69.1%', left: '28.6%', width: '63.8%', height: '26.1%' },
      },
      {
        missionId: 'Reflection',
        top: '52.5%',
        left: '60.5%',
        width: '18.5%',
        height: '32.5%',
        labelBox: { top: '68.3%', left: '10.8%', width: '77.3%', height: '26.8%' },
      },
    ],
  },
  3: {
    bgImage: '/assets/aistudio/Gemini_Generated_Image_ovuk4covuk4covuk_ac6f4a7f.webp',
    stageRatio: 2986 / 1280,
    fitMode: 'cover-landscape',
    startLabel: 'MULAI EPISODE 3',
    reflectionLockMessage:
      'Selesaikan Misi 1 hingga Misi 4 terlebih dahulu untuk membuka The Chamber of Connected Representations.',
    hotspots: [
      {
        missionId: 'M1',
        top: '18%',
        left: '15.5%',
        width: '21%',
        height: '33%',
        labelBox: { top: '75.2%', left: '30.5%', width: '64.3%', height: '20%' },
      },
      {
        missionId: 'M2',
        top: '18%',
        left: '38.5%',
        width: '23%',
        height: '33%',
        labelBox: { top: '75.2%', left: '19.1%', width: '62.6%', height: '19.1%' },
      },
      {
        missionId: 'M3',
        top: '14%',
        left: '63%',
        width: '21.5%',
        height: '37%',
        labelBox: { top: '69.7%', left: '7.4%', width: '65.1%', height: '27.6%' },
      },
      {
        missionId: 'M4',
        top: '52%',
        left: '22%',
        width: '19.5%',
        height: '34.5%',
        labelBox: { top: '71.6%', left: '22.1%', width: '71.8%', height: '23.5%' },
      },
      {
        missionId: 'Reflection',
        top: '52%',
        left: '58%',
        width: '22.5%',
        height: '35%',
        labelBox: { top: '71.1%', left: '6.7%', width: '73.3%', height: '23.7%' },
      },
    ],
  },
  4: {
    bgImage: '/assets/aistudio/Gemini_Generated_Image_kqrcaakqrcaakqrc_7d6b86ce.webp',
    stageRatio: 2986 / 1280,
    fitMode: 'cover-landscape',
    startLabel: 'MULAI EPISODE 4',
    reflectionLockMessage:
      'Selesaikan Misi 1 hingga Misi 4 terlebih dahulu untuk membuka The Chamber of Modelling Wisdom.',
    hotspots: [
      {
        missionId: 'M1',
        top: '13%',
        left: '14.5%',
        width: '19.5%',
        height: '35.5%',
        labelBox: { top: '69.9%', left: '31.3%', width: '62.1%', height: '25.6%' },
      },
      {
        missionId: 'M2',
        top: '17.5%',
        left: '39%',
        width: '20%',
        height: '31%',
        labelBox: { top: '65.2%', left: '16%', width: '68.5%', height: '29%' },
      },
      {
        missionId: 'M3',
        top: '12.5%',
        left: '62.5%',
        width: '19.5%',
        height: '36%',
        labelBox: { top: '69.4%', left: '9.7%', width: '69.7%', height: '25.6%' },
      },
      {
        missionId: 'M4',
        top: '51%',
        left: '21.5%',
        width: '19.5%',
        height: '32%',
        labelBox: { top: '69.1%', left: '27.7%', width: '64.1%', height: '25.9%' },
      },
      {
        missionId: 'Reflection',
        top: '49.5%',
        left: '60.5%',
        width: '19%',
        height: '34%',
        labelBox: { top: '69.4%', left: '8.4%', width: '72.1%', height: '26.2%' },
      },
    ],
  },
  5: {
    bgImage: '/assets/aistudio/Gemini_Generated_Image_wnplofwnplofwnpl_40c26770.webp',
    stageRatio: 2986 / 1280,
    fitMode: 'cover-landscape',
    startLabel: 'MULAI EPISODE 5',
    reflectionLockMessage:
      'Selesaikan Misi 1 hingga Misi 4 terlebih dahulu untuk membuka The Chamber of Reasoned Wisdom.',
    hotspots: [
      {
        missionId: 'M1',
        top: '12%',
        left: '15.5%',
        width: '19.5%',
        height: '37%',
        labelBox: { top: '71.9%', left: '25.6%', width: '66.7%', height: '23.5%' },
      },
      {
        missionId: 'M2',
        top: '17%',
        left: '39%',
        width: '20%',
        height: '32%',
        labelBox: { top: '68.1%', left: '16%', width: '70.5%', height: '27.2%' },
      },
      {
        missionId: 'M3',
        top: '17%',
        left: '62.5%',
        width: '20%',
        height: '32%',
        labelBox: { top: '66.6%', left: '9%', width: '68.5%', height: '28.1%' },
      },
      {
        missionId: 'M4',
        top: '51%',
        left: '22.5%',
        width: '19%',
        height: '32.5%',
        labelBox: { top: '68%', left: '23.7%', width: '67.9%', height: '27.1%' },
      },
      {
        missionId: 'Reflection',
        top: '50%',
        left: '60.5%',
        width: '19%',
        height: '33.5%',
        labelBox: { top: '69%', left: '7.9%', width: '72.6%', height: '26.6%' },
      },
    ],
  },
  6: {
    bgImage: '/assets/aistudio/Gemini_Generated_Image_gpq0hlgpq0hlgpq0_a8989110.webp',
    stageRatio: 2986 / 1280,
    fitMode: 'cover-landscape',
    startLabel: 'MULAI EPISODE 6',
    reflectionLockMessage:
      'Selesaikan Misi 1 hingga Misi 4 terlebih dahulu untuk membuka The Chamber of Integrated Wisdom.',
    hotspots: [
      {
        missionId: 'M1',
        top: '12%',
        left: '14.5%',
        width: '20.5%',
        height: '36.5%',
        labelBox: { top: '71.2%', left: '24.9%', width: '68.3%', height: '23.8%' },
      },
      {
        missionId: 'M2',
        top: '21%',
        left: '38%',
        width: '22%',
        height: '27.5%',
        labelBox: { top: '62.9%', left: '21.8%', width: '59.1%', height: '30.5%' },
      },
      {
        missionId: 'M3',
        top: '13%',
        left: '63%',
        width: '21%',
        height: '35.5%',
        labelBox: { top: '69.6%', left: '6.7%', width: '64.3%', height: '25.4%' },
      },
      {
        missionId: 'M4',
        top: '50%',
        left: '22%',
        width: '19.5%',
        height: '32.5%',
        labelBox: { top: '66.5%', left: '25.1%', width: '65.6%', height: '28.6%' },
      },
      {
        missionId: 'Reflection',
        top: '51.5%',
        left: '60.5%',
        width: '20%',
        height: '31%',
        labelBox: { top: '64.2%', left: '7.5%', width: '69%', height: '30.3%' },
      },
    ],
  },
};

export function isMapworldEpisode(episodeId?: number): boolean {
  return typeof episodeId === 'number' && episodeId in MAPWORLD_CONFIGS;
}

export function getMapworldBgImage(episodeId?: number): string | undefined {
  return typeof episodeId === 'number' ? MAPWORLD_CONFIGS[episodeId]?.bgImage : undefined;
}

export function EpisodeMapworld({
  episode,
  results,
  onBackToEpisodes,
  onDownloadReport,
  onLaunchMission,
  onNotifyLocked,
}: EpisodeMapworldProps) {
  const { play, setTheme } = useGameAudio();
  const config = MAPWORLD_CONFIGS[episode.id] ?? MAPWORLD_CONFIGS[1];

  useEffect(() => {
    setTheme('adventure');
  }, [setTheme]);

  const unlockStatus = getMissionUnlockStatus(episode.id, results);

  const handleHotspotClick = (mission: MissionMeta) => {
    const state = unlockStatus[mission.id];
    if (!state.unlocked) {
      play('wrong');
      const message = mission.isReflection
        ? config.reflectionLockMessage
        : 'Selesaikan misi sebelumnya untuk membuka misi ini.';
      onNotifyLocked(message);
      return;
    }
    onLaunchMission?.(mission.id);
  };

  const handleStartEpisode = () => {
    const order: MissionId[] = ['M1', 'M2', 'M3', 'M4', 'Reflection'];
    const nextMission =
      order.find((id) => unlockStatus[id].unlocked && !unlockStatus[id].completed) ?? 'M1';
    onLaunchMission?.(nextMission);
  };

  return (
    <SeamlessStageFrame
      bgImage={config.bgImage}
      stageRatio={config.stageRatio}
      fitMode={config.fitMode ?? 'contain-wings'}
      hudChildren={
        <>
          {/* Baris Navigasi Atas Sejajar: Peta Episode (Kiri) & Unduh Hasil (Kanan) */}
          <div
            className="pointer-events-none absolute flex items-center justify-between [&>*]:pointer-events-auto"
            style={{
              top: 'max(3%, calc(2% + env(safe-area-inset-top)))',
              left: 'max(3.5%, calc(2.5% + env(safe-area-inset-left)))',
              right: 'max(3.5%, calc(2.5% + env(safe-area-inset-right)))',
            }}
          >
            <button
              type="button"
              onClick={() => {
                play('click');
                onBackToEpisodes();
              }}
              aria-label="Kembali ke Peta Episode"
              title="Peta Episode"
              style={{
                width: 'clamp(34px, 20cqmin, 108px)',
                height: 'clamp(34px, 20cqmin, 108px)',
              }}
              className="flex cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              <img
                src={PETA_EPISODE_BTN_PATH}
                alt="Peta Episode"
                draggable={false}
                className="h-full w-full object-contain drop-shadow-[0_4px_10px_rgba(15,23,42,0.55)] select-none"
              />
            </button>

            <button
              type="button"
              onClick={() => {
                play('click');
                onDownloadReport(episode.id);
              }}
              aria-label={`Unduh Hasil Episode ${episode.id}`}
              style={{
                height: 'clamp(26px, 13cqmin, 58px)',
                padding: '0 clamp(12px, 4cqmin, 28px)',
                gap: 'clamp(5px, 1.7cqmin, 12px)',
                fontSize: 'clamp(11px, 4.1cqmin, 20px)',
                borderWidth: 'max(2px, 0.55cqmin)',
                borderColor: '#FFF3C4',
                boxShadow:
                  '0 max(3.5px, 0.85cqmin) 0 #14532d, 0 8px 18px rgba(15, 23, 42, 0.42), inset 0 2px 0 rgba(255, 255, 255, 0.36)',
              }}
              className="episode-record-download font-display box-border inline-flex cursor-pointer items-center justify-center rounded-full border-solid bg-gradient-to-b from-emerald-400 via-emerald-500 to-emerald-700 font-extrabold tracking-wide text-white transition-all hover:brightness-110 active:translate-y-[2px] whitespace-nowrap"
            >
              <FileDown
                style={{
                  width: 'clamp(13px, 4.5cqmin, 24px)',
                  height: 'clamp(13px, 4.5cqmin, 24px)',
                }}
                className="shrink-0 drop-shadow-[0_1px_0_rgba(6,78,59,0.75)]"
                aria-hidden="true"
              />
              <span className="leading-none drop-shadow-[0_1.5px_0_rgba(6,78,59,0.85)]">
                Unduh Hasil
              </span>
            </button>
          </div>

          {/* Tombol Navigasi Utama: MULAI EPISODE (Sudut Kanan Bawah) */}
          <button
            type="button"
            onClick={handleStartEpisode}
            aria-label={config.startLabel}
            style={{
              position: 'absolute',
              bottom: 'max(4%, calc(3% + env(safe-area-inset-bottom)))',
              right: 'max(3.5%, calc(2.5% + env(safe-area-inset-right)))',
              height: 'clamp(28px, 14.5cqmin, 68px)',
              padding: '0 clamp(16px, 4.8cqmin, 36px)',
              gap: 'clamp(6px, 1.8cqmin, 13px)',
              fontSize: 'clamp(12px, 4.6cqmin, 22px)',
              borderWidth: 'max(2.5px, 0.65cqmin)',
              borderColor: '#F6D365',
              boxShadow:
                '0 max(4px, 0.95cqmin) 0 #14532d, 0 10px 20px rgba(15, 23, 42, 0.48), inset 0 2px 0 rgba(255, 255, 255, 0.4)',
            }}
            className="font-display box-border inline-flex cursor-pointer items-center justify-center rounded-full border-solid bg-gradient-to-b from-emerald-400 via-emerald-500 to-emerald-700 font-extrabold tracking-wide text-white transition-all hover:scale-[1.03] hover:brightness-110 active:translate-y-[2px] whitespace-nowrap"
          >
            <Play
              style={{
                width: 'clamp(13px, 4.6cqmin, 24px)',
                height: 'clamp(13px, 4.6cqmin, 24px)',
              }}
              className="shrink-0 fill-current drop-shadow-[0_1px_0_rgba(6,78,59,0.75)]"
              aria-hidden="true"
            />
            <span className="leading-none drop-shadow-[0_1.5px_0_rgba(6,78,59,0.85)]">
              {config.startLabel}
            </span>
          </button>
        </>
      }
      stageChildren={
        <>
          {/* 5 Area Klik Transparan di Atas Bangunan & Label Peta */}
          {config.hotspots.map((spot) => {
            const mission = episode.missions.find((m) => m.id === spot.missionId);
            if (!mission) return null;

            const state = unlockStatus[mission.id];
            const isCompleted = state.completed;
            const isUnlocked = state.unlocked;
            const statusText = isCompleted
              ? 'Selesai'
              : isUnlocked
                ? 'Terbuka'
                : 'Terkunci';

            return (
              <button
                key={mission.id}
                type="button"
                onClick={() => handleHotspotClick(mission)}
                aria-label={`${mission.label}: ${mission.title} (${statusText})`}
                aria-disabled={!isUnlocked}
                style={{
                  top: spot.top,
                  left: spot.left,
                  width: spot.width,
                  height: spot.height,
                }}
                className="mapworld-hotspot z-10 rounded-2xl focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                {/* Container Label Misi (position: relative) agar badge status menempel presisi di pojok kanan atas label */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none block"
                  style={{
                    position: 'absolute',
                    top: spot.labelBox.top,
                    left: spot.labelBox.left,
                    width: spot.labelBox.width,
                    height: spot.labelBox.height,
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      top: '-10px',
                      right: '-10px',
                      width: 'clamp(20px, 6.8cqmin, 42px)',
                      height: 'clamp(20px, 6.8cqmin, 42px)',
                      borderWidth: 'max(1.5px, 0.42cqmin)',
                    }}
                    className={`inline-flex items-center justify-center rounded-full border-white shadow-lg ${
                      isCompleted
                        ? 'bg-emerald-500 text-white'
                        : !isUnlocked
                          ? 'bg-slate-900/95 text-amber-300'
                          : 'bg-amber-400 text-slate-950'
                    }`}
                  >
                    {isCompleted ? (
                      <Check
                        style={{
                          width: 'clamp(11px, 3.6cqmin, 23px)',
                          height: 'clamp(11px, 3.6cqmin, 23px)',
                        }}
                        strokeWidth={3}
                        aria-hidden="true"
                      />
                    ) : !isUnlocked ? (
                      <Lock
                        style={{
                          width: 'clamp(10px, 3.3cqmin, 20px)',
                          height: 'clamp(10px, 3.3cqmin, 20px)',
                        }}
                        aria-hidden="true"
                      />
                    ) : mission.isReflection ? (
                      <Sparkles
                        style={{
                          width: 'clamp(11px, 3.4cqmin, 21px)',
                          height: 'clamp(11px, 3.4cqmin, 21px)',
                        }}
                        aria-hidden="true"
                      />
                    ) : (
                      <Play
                        style={{
                          width: 'clamp(10px, 3.2cqmin, 19px)',
                          height: 'clamp(10px, 3.2cqmin, 19px)',
                        }}
                        className="translate-x-[0.12cqmin] fill-current"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                </span>
              </button>
            );
          })}
        </>
      }
    />
  );
}
