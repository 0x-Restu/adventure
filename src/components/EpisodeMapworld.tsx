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

interface HotspotRect {
  missionId: MissionId;
  top: string;
  left: string;
  width: string;
  height: string;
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
      { missionId: 'M1', top: '18%', left: '20.5%', width: '16%', height: '31%' },
      { missionId: 'M2', top: '24%', left: '41.5%', width: '17%', height: '25%' },
      { missionId: 'M3', top: '17%', left: '61.5%', width: '17.5%', height: '31%' },
      { missionId: 'M4', top: '47%', left: '27.5%', width: '17.5%', height: '30%' },
      { missionId: 'Reflection', top: '48%', left: '57%', width: '17.5%', height: '30%' },
    ],
  },
  2: {
    bgImage: '/assets/aistudio/Gemini_Generated_Image_2p4ybc2p4ybc2p4y_38b96b48.webp',
    stageRatio: 2972 / 1440,
    startLabel: 'MULAI EPISODE 2',
    reflectionLockMessage:
      'Selesaikan Misi 1 hingga Misi 4 terlebih dahulu untuk membuka The Chamber of Measured Wisdom.',
    hotspots: [
      { missionId: 'M1', top: '18%', left: '9%', width: '22%', height: '30%' },
      { missionId: 'M2', top: '19%', left: '38%', width: '22%', height: '29%' },
      { missionId: 'M3', top: '9%', left: '65%', width: '23%', height: '40%' },
      { missionId: 'M4', top: '49%', left: '15%', width: '25%', height: '36%' },
      { missionId: 'Reflection', top: '48%', left: '61%', width: '25%', height: '37%' },
    ],
  },
  3: {
    bgImage: '/assets/aistudio/Gemini_Generated_Image_dk8h5udk8h5udk8h_315e183a.webp',
    stageRatio: 2730 / 1536,
    startLabel: 'MULAI EPISODE 3',
    reflectionLockMessage:
      'Selesaikan Misi 1 hingga Misi 4 terlebih dahulu untuk membuka The Chamber of Connected Representations.',
    hotspots: [
      { missionId: 'M1', top: '18%', left: '8%', width: '23%', height: '31%' },
      { missionId: 'M2', top: '15%', left: '38%', width: '24%', height: '33%' },
      { missionId: 'M3', top: '12%', left: '68%', width: '24%', height: '37%' },
      { missionId: 'M4', top: '49%', left: '12%', width: '27%', height: '37%' },
      { missionId: 'Reflection', top: '47%', left: '61%', width: '28%', height: '39%' },
    ],
  },
  4: {
    bgImage: '/assets/aistudio/Gemini_Generated_Image_xxf5qyxxf5qyxxf5_04d91422.webp',
    stageRatio: 2752 / 1536,
    startLabel: 'MULAI EPISODE 4',
    reflectionLockMessage:
      'Selesaikan Misi 1 hingga Misi 4 terlebih dahulu untuk membuka The Chamber of Modelling Wisdom.',
    hotspots: [
      { missionId: 'M1', top: '18%', left: '8%', width: '22%', height: '30%' },
      { missionId: 'M2', top: '16%', left: '39%', width: '22%', height: '32%' },
      { missionId: 'M3', top: '11%', left: '67%', width: '24%', height: '37%' },
      { missionId: 'M4', top: '47%', left: '16%', width: '24%', height: '39%' },
      { missionId: 'Reflection', top: '49%', left: '63%', width: '24%', height: '37%' },
    ],
  },
  5: {
    bgImage: '/assets/aistudio/Gemini_Generated_Image_lag5splag5splag5_8ff020d0.webp',
    stageRatio: 2752 / 1536,
    startLabel: 'MULAI EPISODE 5',
    reflectionLockMessage:
      'Selesaikan Misi 1 hingga Misi 4 terlebih dahulu untuk membuka The Chamber of Reasoned Wisdom.',
    hotspots: [
      { missionId: 'M1', top: '17%', left: '10%', width: '21%', height: '31%' },
      { missionId: 'M2', top: '17%', left: '39%', width: '22%', height: '31%' },
      { missionId: 'M3', top: '14%', left: '67%', width: '24%', height: '35%' },
      { missionId: 'M4', top: '48%', left: '17%', width: '23%', height: '37%' },
      { missionId: 'Reflection', top: '48%', left: '62%', width: '25%', height: '38%' },
    ],
  },
  6: {
    bgImage: '/assets/aistudio/Gemini_Generated_Image_rjlepvrjlepvrjle_701bf394.webp',
    stageRatio: 2752 / 1536,
    startLabel: 'MULAI EPISODE 6',
    reflectionLockMessage:
      'Selesaikan Misi 1 hingga Misi 4 terlebih dahulu untuk membuka The Chamber of Integrated Wisdom.',
    hotspots: [
      { missionId: 'M1', top: '18%', left: '9%', width: '23%', height: '31%' },
      { missionId: 'M2', top: '19%', left: '38%', width: '24%', height: '29%' },
      { missionId: 'M3', top: '12%', left: '67%', width: '24%', height: '37%' },
      { missionId: 'M4', top: '46%', left: '16%', width: '24%', height: '40%' },
      { missionId: 'Reflection', top: '47%', left: '62%', width: '26%', height: '39%' },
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
          {/* Tombol Navigasi: Peta Episode (Sudut Kiri Atas) */}
          <button
            type="button"
            onClick={() => {
              play('click');
              onBackToEpisodes();
            }}
            aria-label="Kembali ke Peta Episode"
            title="Peta Episode"
            style={{
              position: 'absolute',
              top: 'max(6%, calc(3.5% + env(safe-area-inset-top)))',
              left: 'max(5.5%, calc(3.5% + env(safe-area-inset-left)))',
              width: 'clamp(34px, 17cqmin, 92px)',
              height: 'clamp(34px, 17cqmin, 92px)',
            }}
            className="flex cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            <img
              src={PETA_EPISODE_BTN_PATH}
              alt="Peta Episode"
              draggable={false}
              className="h-full w-full object-contain drop-shadow-[0_4px_10px_rgba(15,23,42,0.5)] select-none"
            />
          </button>

          {/* Tombol Navigasi: Unduh Hasil (Sudut Kanan Atas) */}
          <button
            type="button"
            onClick={() => {
              play('click');
              onDownloadReport(episode.id);
            }}
            aria-label={`Unduh Hasil Episode ${episode.id}`}
            style={{
              position: 'absolute',
              top: 'max(6.5%, calc(3.5% + env(safe-area-inset-top)))',
              right: 'max(5%, calc(3.5% + env(safe-area-inset-right)))',
              height: 'clamp(24px, 10.5cqmin, 52px)',
              padding: '0 clamp(10px, 3cqmin, 24px)',
              gap: 'clamp(4px, 1.3cqmin, 10px)',
              fontSize: 'clamp(10px, 3.1cqmin, 17px)',
              borderWidth: 'max(1.5px, 0.38cqmin)',
            }}
            className="episode-record-download inline-flex cursor-pointer items-center justify-center rounded-full border-white bg-emerald-600 font-bold text-white shadow-lg transition-all hover:bg-emerald-700 active:scale-95 whitespace-nowrap"
          >
            <FileDown
              style={{
                width: 'clamp(11px, 3.4cqmin, 21px)',
                height: 'clamp(11px, 3.4cqmin, 21px)',
              }}
              className="shrink-0"
              aria-hidden="true"
            />
            <span>Unduh Hasil</span>
          </button>

          {/* Tombol Navigasi: MULAI EPISODE (Sudut Kanan Bawah) */}
          <button
            type="button"
            onClick={handleStartEpisode}
            aria-label={config.startLabel}
            style={{
              position: 'absolute',
              bottom: 'max(5%, calc(3.5% + env(safe-area-inset-bottom)))',
              right: 'max(5%, calc(3.5% + env(safe-area-inset-right)))',
              height: 'clamp(26px, 11.5cqmin, 58px)',
              padding: '0 clamp(12px, 3.6cqmin, 30px)',
              gap: 'clamp(5px, 1.4cqmin, 11px)',
              fontSize: 'clamp(11px, 3.4cqmin, 19px)',
              borderWidth: 'max(1.5px, 0.4cqmin)',
            }}
            className="font-display inline-flex cursor-pointer items-center justify-center rounded-full border-amber-200 bg-gradient-to-b from-emerald-500 to-emerald-700 font-extrabold tracking-wide text-white shadow-xl transition-all hover:scale-105 hover:brightness-110 active:scale-95 whitespace-nowrap"
          >
            <Play
              style={{
                width: 'clamp(11px, 3.5cqmin, 22px)',
                height: 'clamp(11px, 3.5cqmin, 22px)',
              }}
              className="shrink-0 fill-current"
              aria-hidden="true"
            />
            <span>{config.startLabel}</span>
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
                {/* Badge Status (Gembok / Centang / Tersedia) di Sudut Kanan Atas */}
                <span
                  style={{
                    position: 'absolute',
                    top: '2%',
                    right: '2%',
                    width: 'clamp(16px, 5.6cqmin, 38px)',
                    height: 'clamp(16px, 5.6cqmin, 38px)',
                    borderWidth: 'max(1px, 0.34cqmin)',
                  }}
                  className={`pointer-events-none inline-flex items-center justify-center rounded-full border-white shadow-lg ${
                    isCompleted
                      ? 'bg-emerald-500 text-white'
                      : !isUnlocked
                        ? 'bg-slate-900/90 text-amber-300'
                        : 'bg-amber-400 text-slate-950'
                  }`}
                >
                  {isCompleted ? (
                    <Check
                      style={{
                        width: 'clamp(9px, 3.1cqmin, 22px)',
                        height: 'clamp(9px, 3.1cqmin, 22px)',
                      }}
                      strokeWidth={3}
                      aria-hidden="true"
                    />
                  ) : !isUnlocked ? (
                    <Lock
                      style={{
                        width: 'clamp(8px, 2.8cqmin, 19px)',
                        height: 'clamp(8px, 2.8cqmin, 19px)',
                      }}
                      aria-hidden="true"
                    />
                  ) : mission.isReflection ? (
                    <Sparkles
                      style={{
                        width: 'clamp(9px, 2.9cqmin, 20px)',
                        height: 'clamp(9px, 2.9cqmin, 20px)',
                      }}
                      aria-hidden="true"
                    />
                  ) : (
                    <Play
                      style={{
                        width: 'clamp(8px, 2.7cqmin, 18px)',
                        height: 'clamp(8px, 2.7cqmin, 18px)',
                      }}
                      className="translate-x-[0.15cqmin] fill-current"
                      aria-hidden="true"
                    />
                  )}
                </span>
              </button>
            );
          })}
        </>
      }
    />
  );
}
