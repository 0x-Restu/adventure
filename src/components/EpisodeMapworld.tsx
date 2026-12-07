import { useEffect } from 'react';
import { Check, FileDown, Lock, Play, Sparkles } from 'lucide-react';
import { useGameAudio } from '../hooks/useGameAudio';
import { getMissionUnlockStatus } from '../services/episodeRecord';
import { EpisodeMeta, MissionId, MissionMeta, MissionResult } from '../types/game';
import { SeamlessStageFrame } from './SeamlessStageFrame';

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
  startLabel: string;
  reflectionLockMessage: string;
  hotspots: HotspotRect[];
}

export const MAPWORLD_CONFIGS: Record<number, MapworldConfig> = {
  1: {
    bgImage: '/assets/aistudio/Gemini_Generated_Image_4k1oe4k1oe4k1oe4_77340fb5.jpg',
    stageRatio: 2612 / 1632,
    startLabel: 'MULAI EPISODE 1',
    reflectionLockMessage:
      'Selesaikan Misi 1 hingga Misi 4 terlebih dahulu untuk membuka The Knowledge Chamber.',
    hotspots: [
      { missionId: 'M1', top: '23%', left: '10%', width: '22%', height: '34%' },
      { missionId: 'M2', top: '22%', left: '38%', width: '23%', height: '28%' },
      { missionId: 'M3', top: '20%', left: '66%', width: '24%', height: '33%' },
      { missionId: 'M4', top: '52%', left: '19%', width: '24%', height: '31%' },
      { missionId: 'Reflection', top: '54%', left: '60%', width: '24%', height: '32%' },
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
              top: 'max(5.5%, calc(2.5% + env(safe-area-inset-top)))',
              left: 'max(3%, calc(2% + env(safe-area-inset-left)))',
              width: '7%',
              height: '14%',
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
              top: 'max(5.5%, calc(3% + env(safe-area-inset-top)))',
              right: 'max(2.5%, calc(2% + env(safe-area-inset-right)))',
              height: '7.6%',
              padding: '0 2.2cqmin',
              gap: '1cqmin',
              fontSize: '2.1cqmin',
              borderWidth: 'max(1px, 0.32cqmin)',
            }}
            className="episode-record-download inline-flex cursor-pointer items-center justify-center rounded-full border-white bg-emerald-600 font-bold text-white shadow-lg transition-all hover:bg-emerald-700 active:scale-95 whitespace-nowrap"
          >
            <FileDown
              style={{ width: '2.5cqmin', height: '2.5cqmin' }}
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
              bottom: 'max(4%, calc(3% + env(safe-area-inset-bottom)))',
              right: 'max(2.5%, calc(2% + env(safe-area-inset-right)))',
              height: '8.5%',
              padding: '0 2.6cqmin',
              gap: '1.1cqmin',
              fontSize: '2.35cqmin',
              borderWidth: 'max(1px, 0.35cqmin)',
            }}
            className="font-display inline-flex cursor-pointer items-center justify-center rounded-full border-amber-200 bg-gradient-to-b from-emerald-500 to-emerald-700 font-extrabold tracking-wide text-white shadow-xl transition-all hover:scale-105 hover:brightness-110 active:scale-95 whitespace-nowrap"
          >
            <Play
              style={{ width: '2.6cqmin', height: '2.6cqmin' }}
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
                    width: '5.2cqmin',
                    height: '5.2cqmin',
                    borderWidth: 'max(1px, 0.32cqmin)',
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
                      style={{ width: '2.9cqmin', height: '2.9cqmin' }}
                      strokeWidth={3}
                      aria-hidden="true"
                    />
                  ) : !isUnlocked ? (
                    <Lock
                      style={{ width: '2.6cqmin', height: '2.6cqmin' }}
                      aria-hidden="true"
                    />
                  ) : mission.isReflection ? (
                    <Sparkles
                      style={{ width: '2.7cqmin', height: '2.7cqmin' }}
                      aria-hidden="true"
                    />
                  ) : (
                    <Play
                      style={{ width: '2.5cqmin', height: '2.5cqmin' }}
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
