export type ScreenId = 'TITLE' | 'EPISODE_SELECT' | 'MISSION_MAP' | 'MISSION_PLAY';

export type MissionId = 'M1' | 'M2' | 'M3' | 'M4' | 'Reflection';

export type AudioTheme = 'adventure' | 'quest' | 'calm';

export type SfxName =
  | 'click'
  | 'hover'
  | 'dragStart'
  | 'dragOver'
  | 'drop'
  | 'snap'
  | 'cancel'
  | 'correct'
  | 'wrong'
  | 'hint'
  | 'star'
  | 'unlock'
  | 'whoosh'
  | 'complete';

export interface AudioStateSnapshot {
  sfxOn: boolean;
  musicOn: boolean;
  sfxVol: number;
  musicVol: number;
  theme: AudioTheme;
}

export interface MissionMeta {
  id: MissionId;
  order: number;
  label: string;
  title: string;
  focus: string;
  isReflection?: boolean;
}

export interface EpisodeMeta {
  id: number;
  code: string;
  title: string;
  shortTitle: string;
  description: string;
  illustrationKey: 'multiply' | 'divide' | 'decimal' | 'contextual' | 'reasoning' | 'integration';
  accentColor: string;
  accentBg: string;
  accentBorder: string;
  missions: MissionMeta[];
}

export interface ParticipantProfile {
  name: string;
  className: string;
  updatedAt: string;
}

export interface CapturedAnswer {
  selected: string[];
  fields: Array<{ label: string; value: string }>;
  clicked?: string;
}

export interface WrongAttempt {
  answeredAt: string;
  step: string;
  prompt: string;
  outcome: 'salah' | 'belum lengkap';
  feedback: string;
  answer: CapturedAnswer;
}

export interface MissionResult {
  name: string;
  className: string;
  episode: number;
  mission: MissionId;
  title: string;
  status: 'in_progress' | 'completed';
  startedAt: string;
  completedAt?: string;
  score: number | null;
  competencies: string[];
  summary: string;
  page?: string;
  wrongAnswers: WrongAttempt[];
}

export interface EpisodeReport {
  episode: number;
  participant: { name: string; className: string };
  exportedAt: string;
  completedMissionCount: number;
  results: MissionResult[];
}
