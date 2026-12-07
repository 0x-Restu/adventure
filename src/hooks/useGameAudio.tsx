import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { gameAudio } from '../services/gameAudio';
import { AudioStateSnapshot, AudioTheme, SfxName } from '../types/game';

interface AudioContextValue extends AudioStateSnapshot {
  play: (name: SfxName) => void;
  toggleMusic: () => boolean;
  toggleSfx: () => boolean;
  setTheme: (theme: AudioTheme) => void;
  unlock: () => void;
}

const AudioReactContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = useState<AudioStateSnapshot>(() => gameAudio.getState());

  useEffect(() => {
    const unsubscribe = gameAudio.subscribe(setSnapshot);
    const unbind = gameAudio.bindGlobalHandlers();
    return () => {
      unsubscribe();
      unbind();
    };
  }, []);

  const play = useCallback((name: SfxName) => {
    gameAudio.play(name);
  }, []);

  const toggleMusic = useCallback(() => {
    const next = gameAudio.toggleMusic();
    gameAudio.play('click');
    return next;
  }, []);

  const toggleSfx = useCallback(() => {
    const next = gameAudio.toggleSfx();
    if (next) gameAudio.play('click');
    return next;
  }, []);

  const setTheme = useCallback((theme: AudioTheme) => {
    gameAudio.setTheme(theme);
  }, []);

  const unlock = useCallback(() => {
    gameAudio.unlock();
  }, []);

  return (
    <AudioReactContext.Provider
      value={{
        ...snapshot,
        play,
        toggleMusic,
        toggleSfx,
        setTheme,
        unlock,
      }}
    >
      {children}
    </AudioReactContext.Provider>
  );
}

export function useGameAudio(): AudioContextValue {
  const ctx = useContext(AudioReactContext);
  if (!ctx) {
    throw new Error('useGameAudio must be used within an AudioProvider');
  }
  return ctx;
}
