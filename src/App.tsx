import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CheckCircle2, Info } from 'lucide-react';
import { AchievementsModal } from './components/AchievementsModal';
import { AdventureBackdrop } from './components/EpisodeIllustration';
import { isMapworldEpisode } from './components/EpisodeMapworld';
import { EpisodeSelectScreen } from './components/EpisodeSelectScreen';
import { GuideModal } from './components/GuideModal';
import { MissionMapScreen } from './components/MissionMapScreen';
import { E01M01Mission } from './components/missions/e1/E01M01Mission';
import { E01M02Mission } from './components/missions/e1/E01M02Mission';
import { E01M03Mission } from './components/missions/e1/E01M03Mission';
import { E01M04Mission } from './components/missions/e1/E01M04Mission';
import { E01Reflection } from './components/missions/e1/E01Reflection';
import { E02M01Mission } from './components/missions/e2/E02M01Mission';
import { E02M02Mission } from './components/missions/e2/E02M02Mission';
import { E02M03Mission } from './components/missions/e2/E02M03Mission';
import { E02M04Mission } from './components/missions/e2/E02M04Mission';
import { E02Reflection } from './components/missions/e2/E02Reflection';
import { E03M01Mission } from './components/missions/e3/E03M01Mission';
import { E03M02Mission } from './components/missions/e3/E03M02Mission';
import { E03M03Mission } from './components/missions/e3/E03M03Mission';
import { E03M04Mission } from './components/missions/e3/E03M04Mission';
import { E03Reflection } from './components/missions/e3/E03Reflection';
import { E04M01Mission } from './components/missions/e4/E04M01Mission';
import { E04M02Mission } from './components/missions/e4/E04M02Mission';
import { E04M03Mission } from './components/missions/e4/E04M03Mission';
import { E04M04Mission } from './components/missions/e4/E04M04Mission';
import { E04Reflection } from './components/missions/e4/E04Reflection';
import { E05M01Mission } from './components/missions/e5/E05M01Mission';
import { E05M02Mission } from './components/missions/e5/E05M02Mission';
import { E05M03Mission } from './components/missions/e5/E05M03Mission';
import { E05M04Mission } from './components/missions/e5/E05M04Mission';
import { E05Reflection } from './components/missions/e5/E05Reflection';
import { E06M01Mission } from './components/missions/e6/E06M01Mission';
import { E06M02Mission } from './components/missions/e6/E06M02Mission';
import { E06M03Mission } from './components/missions/e6/E06M03Mission';
import { E06M04Mission } from './components/missions/e6/E06M04Mission';
import { E06Reflection } from './components/missions/e6/E06Reflection';
import { ParticipantDialog } from './components/ParticipantDialog';
import { SplashScreen } from './components/SplashScreen';
import { TitleScreen } from './components/TitleScreen';
import { TopBar } from './components/TopBar';
import { EPISODES } from './data/episodes';
import { AudioProvider, useGameAudio } from './hooks/useGameAudio';
import {
  downloadEpisodeReportPDF,
  getMissionUnlockStatus,
  getParticipantProfile,
  getResultsForParticipant,
  markMissionCompleted,
  recordWrongAttempt,
  saveParticipantProfile,
} from './services/episodeRecord';
import {
  MissionId,
  MissionResult,
  ParticipantProfile,
  ScreenId,
  WrongAttempt,
} from './types/game';

interface ToastMessage {
  id: number;
  kind: 'success' | 'info';
  text: string;
}

function FractionAdventureShell() {
  const { play } = useGameAudio();

  const [showSplash, setShowSplash] = useState(true);
  const [screen, setScreen] = useState<ScreenId>('TITLE');
  const [selectedEpisodeId, setSelectedEpisodeId] = useState<number>(1);
  const [activeMissionId, setActiveMissionId] = useState<MissionId>('M1');
  const [profile, setProfile] = useState<ParticipantProfile | null>(() => getParticipantProfile());
  const [results, setResults] = useState<MissionResult[]>(() =>
    getResultsForParticipant(getParticipantProfile()),
  );

  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [pendingNavigateToEpisodes, setPendingNavigateToEpisodes] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((text: string, kind: 'success' | 'info' = 'info') => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), kind, text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3400);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowSplash(false);
    }, 1700);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const refreshResults = useCallback((activeProfile: ParticipantProfile | null) => {
    setResults(getResultsForParticipant(activeProfile));
  }, []);

  useEffect(() => {
    const syncFromStorage = () => {
      const latestProfile = getParticipantProfile();
      setProfile(latestProfile);
      setResults(getResultsForParticipant(latestProfile));
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncFromStorage();
      }
    };
    window.addEventListener('storage', syncFromStorage);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('storage', syncFromStorage);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const totalCompletedMissions = useMemo(() => {
    return EPISODES.reduce((sum, ep) => {
      const status = getMissionUnlockStatus(ep.id, results);
      return sum + (['M1', 'M2', 'M3', 'M4'] as const).filter((m) => status[m].completed).length;
    }, 0);
  }, [results]);

  const activeEpisode = useMemo(
    () => EPISODES.find((ep) => ep.id === selectedEpisodeId) ?? EPISODES[0],
    [selectedEpisodeId],
  );

  const handleStartAdventureClick = () => {
    if (profile?.name.trim()) {
      play('whoosh');
      setScreen('EPISODE_SELECT');
      return;
    }
    setPendingNavigateToEpisodes(true);
    setProfileDialogOpen(true);
  };

  const handleOpenProfileOnly = () => {
    setPendingNavigateToEpisodes(false);
    setProfileDialogOpen(true);
  };

  const handleSaveProfile = (name: string, className: string) => {
    const saved = saveParticipantProfile(name, className);
    if (!saved) {
      showToast('Data peserta tidak berhasil disimpan. Periksa penyimpanan browser.', 'info');
      return;
    }
    setProfile(saved);
    refreshResults(saved);
    setProfileDialogOpen(false);

    if (pendingNavigateToEpisodes) {
      setPendingNavigateToEpisodes(false);
      play('whoosh');
      setScreen('EPISODE_SELECT');
    } else {
      showToast(`Profil tersimpan untuk ${saved.name}.`, 'success');
    }
  };

  const handleSelectEpisode = (episodeId: number) => {
    setSelectedEpisodeId(episodeId);
    setScreen('MISSION_MAP');
  };

  const handleDownloadReport = async (episodeId: number) => {
    try {
      const { fileName, channel } = await downloadEpisodeReportPDF(episodeId, profile);
      play('star');
      const msg =
        channel === 'capacitor-share'
          ? `Laporan PDF siap disimpan/dibagikan: ${fileName}`
          : channel === 'capacitor-saved'
            ? `Laporan PDF tersimpan di perangkat: ${fileName}`
            : `Laporan PDF diunduh: ${fileName}`;
      showToast(msg, 'success');
    } catch {
      play('wrong');
      showToast('Gagal membuat laporan PDF di perangkat ini.', 'info');
    }
  };

  const handleSimulateComplete = (episodeId: number, missionId: MissionId) => {
    const ep = EPISODES.find((item) => item.id === episodeId);
    const mission = ep?.missions.find((item) => item.id === missionId);
    markMissionCompleted(episodeId, missionId, {
      score: 100,
      summary: `${mission?.title ?? missionId} diselesaikan pada pratinjau kerangka Tahap 1.`,
      competencies: mission ? [mission.focus] : [],
    });
    refreshResults(profile);
    showToast(`${mission?.label ?? missionId} ditandai selesai (Skor 100).`, 'success');
  };

  const handleSimulateWrongAttempt = (episodeId: number, missionId: MissionId) => {
    const ep = EPISODES.find((item) => item.id === episodeId);
    const mission = ep?.missions.find((item) => item.id === missionId);
    recordWrongAttempt(episodeId, missionId, {
      step: mission?.label ?? missionId,
      prompt: mission?.focus ?? 'Simulasi soal pecahan',
      outcome: 'salah',
      feedback: 'Contoh catatan jawaban belum tepat untuk verifikasi laporan PDF.',
      answer: {
        selected: ['Contoh pilihan 1/3'],
        fields: [{ label: 'Isian Uji', value: '0,25' }],
      },
    });
    refreshResults(profile);
    showToast('1 percobaan salah dicatat ke riwayat lokal.', 'info');
  };

  const handleLaunchMission = useCallback(
    (episodeId: number, missionId: MissionId) => {
      play('whoosh');
      setSelectedEpisodeId(episodeId);
      setActiveMissionId(missionId);
      setScreen('MISSION_PLAY');
    },
    [play],
  );

  const handleCompleteMission = useCallback(
    (
      episodeId: number,
      missionId: MissionId,
      score: number,
      summary: string,
      competencies: string[],
    ) => {
      markMissionCompleted(episodeId, missionId, { score, summary, competencies });
      refreshResults(profile);
      const label =
        missionId === 'Reflection'
          ? `Refleksi Episode ${episodeId}`
          : `Misi ${missionId.replace('M', '')}`;
      showToast(`${label} selesai dan tersimpan (Skor ${score}).`, 'success');
    },
    [profile, refreshResults, showToast],
  );

  const handleRecordMissionWrong = useCallback(
    (episodeId: number, missionId: MissionId, attempt: Omit<WrongAttempt, 'answeredAt'>) => {
      recordWrongAttempt(episodeId, missionId, attempt);
      refreshResults(profile);
    },
    [profile, refreshResults],
  );

  const activeMissionMeta = useMemo(
    () => activeEpisode.missions.find((m) => m.id === activeMissionId),
    [activeEpisode, activeMissionId],
  );

  const headerTitle =
    screen === 'TITLE'
      ? 'Fraction Adventure'
      : screen === 'EPISODE_SELECT'
        ? 'Pilih Episode'
        : screen === 'MISSION_PLAY'
          ? `${activeMissionMeta?.label ?? 'Misi'} · ${activeEpisode.code}`
          : activeEpisode.code;

  const handleBack =
    screen === 'MISSION_PLAY'
      ? () => {
          play('click');
          setScreen('MISSION_MAP');
        }
      : screen === 'MISSION_MAP'
        ? () => setScreen('EPISODE_SELECT')
        : screen === 'EPISODE_SELECT'
          ? () => setScreen('TITLE')
          : undefined;

  const backLabel =
    screen === 'MISSION_PLAY'
      ? 'Peta Misi'
      : screen === 'MISSION_MAP'
        ? 'Episode'
        : 'Beranda';

  const isMapworldFixed =
    screen === 'MISSION_MAP' && isMapworldEpisode(activeEpisode.id);
  const isMissionPlay = screen === 'MISSION_PLAY';
  const isFixedScreen =
    screen === 'TITLE' || screen === 'EPISODE_SELECT' || isMapworldFixed;

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden text-slate-900">
      <AnimatePresence>
        {showSplash && <SplashScreen />}
      </AnimatePresence>

      <AdventureBackdrop screen={screen} episodeId={activeEpisode.id} />

      {screen !== 'EPISODE_SELECT' && !isMapworldFixed && (
        <TopBar
          title={headerTitle}
          transparent={isFixedScreen}
          compact={isMissionPlay}
          onBack={handleBack}
          backLabel={backLabel}
          profile={profile}
          onOpenProfile={handleOpenProfileOnly}
        />
      )}

      <main
        className={`relative z-10 flex-1 ${
          isFixedScreen || isMissionPlay ? 'min-h-0 overflow-hidden' : 'safe-pb'
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {screen === 'TITLE' && (
            <motion.div
              key="screen-title"
              className="h-full"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <TitleScreen
                profile={profile}
                totalCompletedMissions={totalCompletedMissions}
                totalMissions={24}
                onStartAdventure={handleStartAdventureClick}
                onOpenGuide={() => setGuideOpen(true)}
                onOpenAchievements={() => setAchievementsOpen(true)}
              />
            </motion.div>
          )}

          {screen === 'EPISODE_SELECT' && (
            <motion.div
              key="screen-episodes"
              className="flex h-full w-full items-center justify-center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <EpisodeSelectScreen
                profile={profile}
                results={results}
                onSelectEpisode={handleSelectEpisode}
                onEditProfile={handleOpenProfileOnly}
                onBackToHome={() => setScreen('TITLE')}
              />
            </motion.div>
          )}

          {screen === 'MISSION_MAP' && (
            <motion.div
              key={`screen-mission-map-${activeEpisode.id}`}
              className={
                isMapworldFixed ? 'flex h-full w-full items-center justify-center' : undefined
              }
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <MissionMapScreen
                episode={activeEpisode}
                results={results}
                onBackToEpisodes={() => setScreen('EPISODE_SELECT')}
                onDownloadReport={handleDownloadReport}
                onLaunchMission={
                  activeEpisode.id >= 1 && activeEpisode.id <= 6
                    ? (missionId) => handleLaunchMission(activeEpisode.id, missionId)
                    : undefined
                }
                onSimulateComplete={handleSimulateComplete}
                onSimulateWrongAttempt={handleSimulateWrongAttempt}
                onNotifyLocked={(msg) => showToast(msg, 'info')}
              />
            </motion.div>
          )}

          {screen === 'MISSION_PLAY' && activeEpisode.id === 1 && (
            <motion.div
              key={`screen-mission-play-1-${activeMissionId}`}
              className="h-full"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeMissionId === 'M1' && (
                <E01M01Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(1, 'M1', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(1, 'M1', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                />
              )}
              {activeMissionId === 'M2' && (
                <E01M02Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(1, 'M2', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(1, 'M2', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                />
              )}
              {activeMissionId === 'M3' && (
                <E01M03Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(1, 'M3', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(1, 'M3', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                />
              )}
              {activeMissionId === 'M4' && (
                <E01M04Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(1, 'M4', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(1, 'M4', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                />
              )}
              {activeMissionId === 'Reflection' && (
                <E01Reflection
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(1, 'Reflection', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(1, 'Reflection', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                />
              )}
            </motion.div>
          )}

          {screen === 'MISSION_PLAY' && activeEpisode.id === 2 && (
            <motion.div
              key={`screen-mission-play-2-${activeMissionId}`}
              className="h-full"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeMissionId === 'M1' && (
                <E02M01Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(2, 'M1', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(2, 'M1', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                />
              )}
              {activeMissionId === 'M2' && (
                <E02M02Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(2, 'M2', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(2, 'M2', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                />
              )}
              {activeMissionId === 'M3' && (
                <E02M03Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(2, 'M3', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(2, 'M3', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                />
              )}
              {activeMissionId === 'M4' && (
                <E02M04Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(2, 'M4', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(2, 'M4', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                  onGoToReflection={() => handleLaunchMission(2, 'Reflection')}
                />
              )}
              {activeMissionId === 'Reflection' && (
                <E02Reflection
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(2, 'Reflection', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(2, 'Reflection', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                />
              )}
            </motion.div>
          )}

          {screen === 'MISSION_PLAY' && activeEpisode.id === 3 && (
            <motion.div
              key={`screen-mission-play-3-${activeMissionId}`}
              className="h-full"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeMissionId === 'M1' && (
                <E03M01Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(3, 'M1', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(3, 'M1', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                  onNextMission={() => handleLaunchMission(3, 'M2')}
                />
              )}
              {activeMissionId === 'M2' && (
                <E03M02Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(3, 'M2', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(3, 'M2', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                  onNextMission={() => handleLaunchMission(3, 'M3')}
                />
              )}
              {activeMissionId === 'M3' && (
                <E03M03Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(3, 'M3', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(3, 'M3', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                  onNextMission={() => handleLaunchMission(3, 'M4')}
                />
              )}
              {activeMissionId === 'M4' && (
                <E03M04Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(3, 'M4', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(3, 'M4', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                  onGoToReflection={() => handleLaunchMission(3, 'Reflection')}
                />
              )}
              {activeMissionId === 'Reflection' && (
                <E03Reflection
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(3, 'Reflection', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(3, 'Reflection', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                />
              )}
            </motion.div>
          )}

          {screen === 'MISSION_PLAY' && activeEpisode.id === 4 && (
            <motion.div
              key={`screen-mission-play-4-${activeMissionId}`}
              className="h-full"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeMissionId === 'M1' && (
                <E04M01Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(4, 'M1', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(4, 'M1', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                  onNextMission={() => handleLaunchMission(4, 'M2')}
                />
              )}
              {activeMissionId === 'M2' && (
                <E04M02Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(4, 'M2', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(4, 'M2', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                  onNextMission={() => handleLaunchMission(4, 'M3')}
                />
              )}
              {activeMissionId === 'M3' && (
                <E04M03Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(4, 'M3', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(4, 'M3', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                  onNextMission={() => handleLaunchMission(4, 'M4')}
                />
              )}
              {activeMissionId === 'M4' && (
                <E04M04Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(4, 'M4', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(4, 'M4', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                  onGoToReflection={() => handleLaunchMission(4, 'Reflection')}
                />
              )}
              {activeMissionId === 'Reflection' && (
                <E04Reflection
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(4, 'Reflection', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(4, 'Reflection', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                />
              )}
            </motion.div>
          )}

          {screen === 'MISSION_PLAY' && activeEpisode.id === 5 && (
            <motion.div
              key={`screen-mission-play-5-${activeMissionId}`}
              className="h-full"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeMissionId === 'M1' && (
                <E05M01Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(5, 'M1', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(5, 'M1', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                  onNextMission={() => handleLaunchMission(5, 'M2')}
                />
              )}
              {activeMissionId === 'M2' && (
                <E05M02Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(5, 'M2', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(5, 'M2', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                  onNextMission={() => handleLaunchMission(5, 'M3')}
                />
              )}
              {activeMissionId === 'M3' && (
                <E05M03Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(5, 'M3', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(5, 'M3', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                  onNextMission={() => handleLaunchMission(5, 'M4')}
                />
              )}
              {activeMissionId === 'M4' && (
                <E05M04Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(5, 'M4', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(5, 'M4', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                  onGoToReflection={() => handleLaunchMission(5, 'Reflection')}
                />
              )}
              {activeMissionId === 'Reflection' && (
                <E05Reflection
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(5, 'Reflection', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(5, 'Reflection', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                />
              )}
            </motion.div>
          )}

          {screen === 'MISSION_PLAY' && activeEpisode.id === 6 && (
            <motion.div
              key={`screen-mission-play-6-${activeMissionId}`}
              className="h-full"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeMissionId === 'M1' && (
                <E06M01Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(6, 'M1', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(6, 'M1', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                  onNextMission={() => handleLaunchMission(6, 'M2')}
                />
              )}
              {activeMissionId === 'M2' && (
                <E06M02Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(6, 'M2', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(6, 'M2', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                  onNextMission={() => handleLaunchMission(6, 'M3')}
                />
              )}
              {activeMissionId === 'M3' && (
                <E06M03Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(6, 'M3', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(6, 'M3', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                  onNextMission={() => handleLaunchMission(6, 'M4')}
                />
              )}
              {activeMissionId === 'M4' && (
                <E06M04Mission
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(6, 'M4', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(6, 'M4', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                  onGoToReflection={() => handleLaunchMission(6, 'Reflection')}
                />
              )}
              {activeMissionId === 'Reflection' && (
                <E06Reflection
                  onComplete={(score, summary, competencies) =>
                    handleCompleteMission(6, 'Reflection', score, summary, competencies)
                  }
                  onRecordWrong={(attempt) => handleRecordMissionWrong(6, 'Reflection', attempt)}
                  onBackToMap={() => {
                    play('click');
                    setScreen('MISSION_MAP');
                  }}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <ParticipantDialog
        open={profileDialogOpen}
        initialProfile={profile}
        submitLabel={pendingNavigateToEpisodes ? 'Simpan dan mulai' : 'Simpan profil'}
        onClose={() => {
          setProfileDialogOpen(false);
          setPendingNavigateToEpisodes(false);
        }}
        onSave={handleSaveProfile}
      />

      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />

      <AchievementsModal
        open={achievementsOpen}
        profile={profile}
        results={results}
        onClose={() => setAchievementsOpen(false)}
        onDownloadReport={handleDownloadReport}
        onOpenEpisode={(epId) => {
          setAchievementsOpen(false);
          setSelectedEpisodeId(epId);
          setScreen('MISSION_MAP');
        }}
      />

      {/* Non-blocking status toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4 safe-pb"
          >
            <div
              className={`pointer-events-auto flex max-w-md items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-lg ${
                toast.kind === 'success'
                  ? 'border-emerald-200 bg-emerald-900 text-white'
                  : 'border-slate-700 bg-slate-900 text-white'
              }`}
            >
              {toast.kind === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
              ) : (
                <Info className="h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />
              )}
              <span>{toast.text}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AudioProvider>
        <FractionAdventureShell />
      </AudioProvider>
    </MotionConfig>
  );
}
