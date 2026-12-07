import { AudioStateSnapshot, AudioTheme, SfxName } from '../types/game';

const STORE_KEY = 'dgs_audio_v1';

interface ToneOptions {
  f: number;
  to?: number;
  d?: number;
  a?: number;
  v?: number;
  type?: OscillatorType;
  t?: number;
  lp?: number;
  dest?: AudioNode | null;
}

interface NoiseOptions {
  f?: number;
  to?: number;
  d?: number;
  a?: number;
  v?: number;
  q?: number;
  ftype?: BiquadFilterType;
  t?: number;
  dest?: AudioNode | null;
}

type Chord = [number, number, number, number];

interface ThemeConfig {
  bpm: number;
  prog: Chord[];
  arp: Array<number | null>;
  melody: number;
  bass: boolean;
}

const CHORDS: Record<'C' | 'Am' | 'F' | 'G' | 'Dm' | 'Em', Chord> = {
  C: [36, 60, 64, 67],
  Am: [33, 57, 60, 64],
  F: [29, 53, 57, 60],
  G: [31, 55, 59, 62],
  Dm: [38, 62, 65, 69],
  Em: [40, 59, 62, 67],
};

const PENTA = [60, 62, 64, 67, 69, 72, 74, 76];

const THEMES: Record<AudioTheme, ThemeConfig> = {
  adventure: {
    bpm: 100,
    prog: [CHORDS.C, CHORDS.Am, CHORDS.F, CHORDS.G],
    arp: [0, 1, 2, 1, 0, 1, 2, 1],
    melody: 0.45,
    bass: true,
  },
  quest: {
    bpm: 116,
    prog: [CHORDS.Am, CHORDS.F, CHORDS.C, CHORDS.G],
    arp: [0, 1, 2, 1, 2, 1, 0, 1],
    melody: 0.55,
    bass: true,
  },
  calm: {
    bpm: 72,
    prog: [CHORDS.F, CHORDS.C, CHORDS.Dm, CHORDS.G],
    arp: [0, null, 1, null, 2, null, 1, null],
    melody: 0.25,
    bass: false,
  },
};

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;

  private sfxOn = true;
  private musicOn = true;
  private sfxVol = 0.8;
  private musicVol = 0.3;
  private theme: AudioTheme = 'adventure';
  private unlocked = false;

  private schedulerTimer: number | null = null;
  private nextNoteTime = 0;
  private currentStep = 0;

  private listeners = new Set<(state: AudioStateSnapshot) => void>();
  private initializedGlobalListeners = false;
  private lastDragOverAt = 0;
  private pointerDragging = false;

  constructor() {
    this.loadPreferences();
  }

  private loadPreferences(): void {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<AudioStateSnapshot>;
      if (typeof parsed.sfxOn === 'boolean') this.sfxOn = parsed.sfxOn;
      if (typeof parsed.musicOn === 'boolean') this.musicOn = parsed.musicOn;
      if (typeof parsed.sfxVol === 'number') this.sfxVol = parsed.sfxVol;
      if (typeof parsed.musicVol === 'number') this.musicVol = parsed.musicVol;
      if (parsed.theme && parsed.theme in THEMES) this.theme = parsed.theme;
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  private savePreferences(): void {
    try {
      localStorage.setItem(
        STORE_KEY,
        JSON.stringify({
          sfxOn: this.sfxOn,
          musicOn: this.musicOn,
          sfxVol: this.sfxVol,
          musicVol: this.musicVol,
          theme: this.theme,
        }),
      );
    } catch {
      // Ignore storage errors
    }
  }

  private notify(): void {
    const snap = this.getState();
    this.listeners.forEach((listener) => listener(snap));
  }

  public subscribe(listener: (state: AudioStateSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getState(): AudioStateSnapshot {
    return {
      sfxOn: this.sfxOn,
      musicOn: this.musicOn,
      sfxVol: this.sfxVol,
      musicVol: this.musicVol,
      theme: this.theme,
    };
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    if (typeof window === 'undefined') return null;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const c = new AudioCtx();
    this.ctx = c;

    const compressor = c.createDynamicsCompressor();
    this.sfxGain = c.createGain();
    this.musicGain = c.createGain();
    this.sfxGain.gain.value = this.sfxOn ? this.sfxVol : 0;
    this.musicGain.gain.value = 0;

    this.sfxGain.connect(compressor);
    this.musicGain.connect(compressor);
    compressor.connect(c.destination);

    const len = c.sampleRate;
    this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
    const data = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    return c;
  }

  private tone(opts: ToneOptions): void {
    const c = this.ctx;
    if (!c || !this.sfxGain) return;

    const t0 = c.currentTime + (opts.t ?? 0);
    const d = opts.d ?? 0.15;
    const a = opts.a ?? 0.005;
    const v = opts.v ?? 0.3;

    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = opts.type ?? 'sine';
    osc.frequency.setValueAtTime(opts.f, t0);
    if (opts.to) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t0 + d);
    }

    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);

    if (opts.lp) {
      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = opts.lp;
      osc.connect(filter);
      filter.connect(g);
    } else {
      osc.connect(g);
    }

    g.connect(opts.dest ?? this.sfxGain);
    osc.start(t0);
    osc.stop(t0 + d + 0.05);
  }

  private noise(opts: NoiseOptions): void {
    const c = this.ctx;
    if (!c || !this.noiseBuf || !this.sfxGain) return;

    const t0 = c.currentTime + (opts.t ?? 0);
    const d = opts.d ?? 0.1;

    const src = c.createBufferSource();
    src.buffer = this.noiseBuf;

    const filter = c.createBiquadFilter();
    filter.type = opts.ftype ?? 'bandpass';
    filter.frequency.setValueAtTime(opts.f ?? 1500, t0);
    if (opts.to) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.to), t0 + d);
    }
    filter.Q.value = opts.q ?? 1;

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, opts.v ?? 0.2), t0 + (opts.a ?? 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);

    src.connect(filter);
    filter.connect(g);
    g.connect(opts.dest ?? this.sfxGain);

    src.start(t0);
    src.stop(t0 + d + 0.05);
  }

  private playFx(name: SfxName): void {
    switch (name) {
      case 'click':
        this.tone({ f: 620, to: 920, d: 0.07, type: 'triangle', v: 0.35 });
        this.tone({ f: 1240, d: 0.05, type: 'sine', v: 0.12, t: 0.01 });
        break;
      case 'hover':
        this.tone({ f: 540, d: 0.04, type: 'sine', v: 0.08 });
        break;
      case 'dragStart':
        this.tone({ f: 330, to: 660, d: 0.12, type: 'triangle', v: 0.3 });
        this.noise({ f: 1800, to: 4200, d: 0.1, v: 0.05, q: 2 });
        break;
      case 'dragOver':
        this.tone({ f: 760, d: 0.03, type: 'sine', v: 0.1 });
        break;
      case 'drop':
        this.tone({ f: 200, to: 110, d: 0.14, type: 'sine', v: 0.55 });
        this.noise({ f: 900, d: 0.05, v: 0.12, q: 1.2 });
        break;
      case 'snap':
        this.playFx('drop');
        this.tone({ f: midiToFreq(79), d: 0.25, type: 'sine', v: 0.25, t: 0.05 });
        this.tone({ f: midiToFreq(84), d: 0.35, type: 'sine', v: 0.2, t: 0.1 });
        break;
      case 'cancel':
        this.tone({ f: 520, to: 260, d: 0.16, type: 'triangle', v: 0.25 });
        this.noise({ f: 2500, to: 700, d: 0.16, v: 0.06, q: 1.5 });
        break;
      case 'correct':
        [72, 76, 79, 84].forEach((m, i) => {
          this.tone({ f: midiToFreq(m), d: 0.3, type: 'triangle', v: 0.32, t: i * 0.09 });
          this.tone({ f: midiToFreq(m + 12), d: 0.2, type: 'sine', v: 0.08, t: i * 0.09 });
        });
        break;
      case 'wrong':
        this.tone({ f: 330, to: 262, d: 0.22, type: 'sawtooth', v: 0.16, lp: 900 });
        this.tone({ f: 262, to: 196, d: 0.3, type: 'sawtooth', v: 0.16, lp: 800, t: 0.16 });
        break;
      case 'hint':
        this.tone({ f: midiToFreq(88), d: 0.5, type: 'sine', v: 0.18 });
        this.tone({ f: midiToFreq(95), d: 0.6, type: 'sine', v: 0.1, t: 0.08 });
        break;
      case 'star':
        [91, 95, 98, 103].forEach((m, i) => {
          this.tone({ f: midiToFreq(m), d: 0.4, type: 'sine', v: 0.16, t: i * 0.06 });
        });
        break;
      case 'unlock':
        this.tone({ f: 200, to: 800, d: 0.45, type: 'triangle', v: 0.22, lp: 2500 });
        this.noise({ f: 400, to: 5000, d: 0.45, v: 0.07, q: 0.8 });
        this.tone({ f: midiToFreq(84), d: 0.5, type: 'sine', v: 0.2, t: 0.4 });
        break;
      case 'whoosh':
        this.noise({ f: 300, to: 3500, d: 0.35, v: 0.14, q: 0.7, a: 0.12 });
        break;
      case 'complete': {
        const seq: Array<[number, number]> = [
          [72, 0],
          [72, 0.12],
          [72, 0.24],
          [76, 0.4],
          [79, 0.6],
          [84, 0.85],
        ];
        seq.forEach(([note, delay]) => {
          const dur = note === 84 ? 0.9 : 0.22;
          this.tone({ f: midiToFreq(note), d: dur, type: 'triangle', v: 0.3, t: delay });
          this.tone({ f: midiToFreq(note - 12), d: dur, type: 'sine', v: 0.18, t: delay });
        });
        [60, 64, 67, 72].forEach((m) => {
          this.tone({ f: midiToFreq(m), d: 1.2, type: 'sine', v: 0.1, t: 0.85, a: 0.05 });
        });
        break;
      }
    }
  }

  public play(name: SfxName): void {
    if (!this.sfxOn) return;
    const c = this.ensureContext();
    if (!c) return;
    if (c.state === 'suspended') {
      void c.resume();
    }
    this.playFx(name);
  }

  private playMusicStep(step: number, time: number): void {
    const c = this.ctx;
    if (!c || !this.musicGain) return;

    const th = THEMES[this.theme] || THEMES.adventure;
    const bar = Math.floor(step / 8) % th.prog.length;
    const s8 = step % 8;
    const ch = th.prog[bar];
    const off = Math.max(0, time - c.currentTime);
    const beat = 60 / th.bpm;

    if (s8 === 0) {
      [1, 2, 3].forEach((i) => {
        this.tone({
          f: midiToFreq(ch[i]),
          d: beat * 4.2,
          a: 0.4,
          type: 'triangle',
          v: 0.07,
          t: off,
          lp: 1200,
          dest: this.musicGain,
        });
      });
      if (th.bass) {
        this.tone({
          f: midiToFreq(ch[0]),
          d: beat * 1.8,
          a: 0.02,
          type: 'sine',
          v: 0.22,
          t: off,
          dest: this.musicGain,
        });
      }
    }

    if (th.bass && s8 === 4) {
      this.tone({
        f: midiToFreq(ch[0] + 7),
        d: beat * 1.2,
        a: 0.02,
        type: 'sine',
        v: 0.15,
        t: off,
        dest: this.musicGain,
      });
    }

    const ai = th.arp[s8];
    if (ai !== null && ai !== undefined) {
      this.tone({
        f: midiToFreq(ch[1 + ai] + 12),
        d: beat * 0.9,
        a: 0.005,
        type: 'triangle',
        v: 0.09,
        t: off,
        lp: 2600,
        dest: this.musicGain,
      });
    }

    if ((s8 === 0 || s8 === 3 || s8 === 6) && Math.random() < th.melody) {
      const note = PENTA[Math.floor(Math.random() * PENTA.length)];
      this.tone({
        f: midiToFreq(note + 12),
        d: beat * 1.6,
        a: 0.01,
        type: 'sine',
        v: 0.075,
        t: off,
        dest: this.musicGain,
      });
      this.tone({
        f: midiToFreq(note + 12),
        d: beat * 1.6,
        a: 0.01,
        type: 'sine',
        v: 0.03,
        t: off + beat * 0.75,
        dest: this.musicGain,
      });
    }
  }

  private runScheduler = (): void => {
    const c = this.ctx;
    if (!c) return;
    const th = THEMES[this.theme] || THEMES.adventure;
    while (this.nextNoteTime < c.currentTime + 0.3) {
      this.playMusicStep(this.currentStep, this.nextNoteTime);
      this.nextNoteTime += 60 / th.bpm / 2;
      this.currentStep = (this.currentStep + 1) % 32;
    }
  };

  public startMusic(): void {
    const c = this.ensureContext();
    if (!c || !this.musicGain) return;
    if (c.state === 'suspended') {
      void c.resume();
    }
    this.musicGain.gain.cancelScheduledValues(c.currentTime);
    this.musicGain.gain.setTargetAtTime(this.musicOn ? this.musicVol : 0, c.currentTime, 0.4);
    if (this.schedulerTimer !== null) return;
    this.nextNoteTime = c.currentTime + 0.1;
    this.currentStep = 0;
    this.schedulerTimer = window.setInterval(this.runScheduler, 60);
  }

  public stopMusic(): void {
    if (!this.ctx || !this.musicGain || this.schedulerTimer === null) return;
    this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
    const timer = this.schedulerTimer;
    this.schedulerTimer = null;
    window.setTimeout(() => {
      window.clearInterval(timer);
    }, 700);
  }

  public setTheme(theme: AudioTheme): void {
    if (!(theme in THEMES) || this.theme === theme) return;
    this.theme = theme;
    this.savePreferences();
    if (this.schedulerTimer !== null && this.ctx) {
      this.currentStep = 0;
      this.nextNoteTime = this.ctx.currentTime + 0.15;
    }
    this.notify();
  }

  public toggleMusic(force?: boolean): boolean {
    this.musicOn = force === undefined ? !this.musicOn : Boolean(force);
    this.savePreferences();
    if (this.musicOn) {
      this.startMusic();
    } else if (this.ctx && this.musicGain) {
      this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
    }
    this.notify();
    return this.musicOn;
  }

  public toggleSfx(force?: boolean): boolean {
    this.sfxOn = force === undefined ? !this.sfxOn : Boolean(force);
    this.savePreferences();
    if (this.ctx && this.sfxGain) {
      this.sfxGain.gain.value = this.sfxOn ? this.sfxVol : 0;
    }
    this.notify();
    return this.sfxOn;
  }

  public unlock = (): void => {
    this.unlocked = true;
    const c = this.ensureContext();
    if (c && c.state === 'suspended') {
      void c.resume();
    }
    if (this.musicOn && this.schedulerTimer === null) {
      this.startMusic();
    }
  };

  public bindGlobalHandlers(): () => void {
    if (typeof document === 'undefined' || this.initializedGlobalListeners) {
      return () => {};
    }
    this.initializedGlobalListeners = true;

    const unlockHandler = () => this.unlock();

    const dragStartHandler = () => this.play('dragStart');
    const dragEnterHandler = (e: Event) => {
      const target = e.target as Element | null;
      const zone = target?.closest?.('.dropzone, .drop-zone, .slot, [data-drop]');
      const now = Date.now();
      if (zone && now - this.lastDragOverAt > 150) {
        this.lastDragOverAt = now;
        this.play('dragOver');
      }
    };
    const dropHandler = (e: Event) => {
      const target = e.target as Element | null;
      const zone = target?.closest?.('.dropzone, .drop-zone, .slot, [data-drop]');
      const flag = zone?.getAttribute('data-correct');
      if (flag === 'true') this.play('snap');
      else if (flag === 'false') this.play('wrong');
      else this.play('drop');
    };
    const dragEndHandler = (e: DragEvent) => {
      if (e.dataTransfer && e.dataTransfer.dropEffect === 'none') {
        this.play('cancel');
      }
    };

    const pointerDownDragHandler = (e: PointerEvent) => {
      const target = e.target as Element | null;
      const draggable = target?.closest?.('.draggable, .drag-item, [data-drag]');
      if (draggable && draggable.getAttribute('draggable') !== 'true') {
        this.pointerDragging = true;
        this.play('dragStart');
      }
    };
    const pointerUpDragHandler = (e: PointerEvent) => {
      if (!this.pointerDragging) return;
      this.pointerDragging = false;
      const under = document.elementFromPoint(e.clientX, e.clientY);
      const zone = under?.closest?.('.dropzone, .drop-zone, .slot, [data-drop]');
      if (!zone) {
        this.play('cancel');
        return;
      }
      const flag = zone.getAttribute('data-correct');
      if (flag === 'true') this.play('snap');
      else if (flag === 'false') this.play('wrong');
      else this.play('drop');
    };

    const visibilityHandler = () => {
      if (!this.ctx) return;
      if (document.hidden) {
        void this.ctx.suspend();
      } else if (this.unlocked) {
        void this.ctx.resume();
      }
    };

    document.addEventListener('pointerdown', unlockHandler, { passive: true });
    document.addEventListener('touchend', unlockHandler, { passive: true });
    document.addEventListener('click', unlockHandler, { passive: true });
    document.addEventListener('keydown', unlockHandler, { passive: true });
    document.addEventListener('touchstart', unlockHandler, { passive: true });
    document.addEventListener('dragstart', dragStartHandler, true);
    document.addEventListener('dragenter', dragEnterHandler, true);
    document.addEventListener('drop', dropHandler, true);
    document.addEventListener('dragend', dragEndHandler as EventListener, true);
    document.addEventListener('pointerdown', pointerDownDragHandler, true);
    document.addEventListener('pointerup', pointerUpDragHandler, true);
    document.addEventListener('visibilitychange', visibilityHandler);

    return () => {
      this.initializedGlobalListeners = false;
      document.removeEventListener('pointerdown', unlockHandler);
      document.removeEventListener('touchend', unlockHandler);
      document.removeEventListener('click', unlockHandler);
      document.removeEventListener('keydown', unlockHandler);
      document.removeEventListener('touchstart', unlockHandler);
      document.removeEventListener('dragstart', dragStartHandler, true);
      document.removeEventListener('dragenter', dragEnterHandler, true);
      document.removeEventListener('drop', dropHandler, true);
      document.removeEventListener('dragend', dragEndHandler as EventListener, true);
      document.removeEventListener('pointerdown', pointerDownDragHandler, true);
      document.removeEventListener('pointerup', pointerUpDragHandler, true);
      document.removeEventListener('visibilitychange', visibilityHandler);
    };
  }
}

export const gameAudio = new GameAudioEngine();
