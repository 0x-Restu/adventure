import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  Droplets,
  Grid2x2,
  GripVertical,
  MessageSquare,
  Repeat,
  RotateCcw,
  Scale,
  Search,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';

const STORAGE_KEY = 'fractionAdventure.episode1.reflection.v1';

interface ReflectionAnswers {
  concept: string;
  representation: number[];
  representationOther: string;
  order: number[];
  contexts: number[];
  contextExample: string;
  strategy: string;
  strategyNote: string;
  mission: string;
  emotion: string;
  affectiveNote: string;
  confidence: string;
  closingNote: string;
  completed: boolean;
}

const DEFAULT_ANSWERS: ReflectionAnswers = {
  concept: '',
  representation: [],
  representationOther: '',
  order: [2, 0, 1],
  contexts: [],
  contextExample: '',
  strategy: '',
  strategyNote: '',
  mission: '',
  emotion: '',
  affectiveNote: '',
  confidence: '',
  closingNote: '',
  completed: false,
};

const STEPS = [
  { id: 'S21-1', title: 'Orientasi Refleksi' },
  { id: 'S21-2', title: 'Refleksi Konsep' },
  { id: 'S21-3', title: 'Refleksi Representasi' },
  { id: 'S21-4', title: 'Refleksi Algoritma' },
  { id: 'S21-5', title: 'Refleksi Konteks' },
  { id: 'S21-6', title: 'Refleksi Strategi' },
  { id: 'S21-7', title: 'Refleksi Perasaan' },
  { id: 'S21-8', title: 'Tingkat Keyakinan' },
] as const;

const ORDER_LABELS = [
  'Memahami pola bagian',
  'Menyusun aturan umum',
  'Menerapkan pada contoh baru',
];

interface E01ReflectionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
}

function loadSavedAnswers(): { data: ReflectionAnswers; notice: string } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { data: { ...DEFAULT_ANSWERS }, notice: '' };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new TypeError('Invalid reflection format');
    }
    const merged: ReflectionAnswers = { ...DEFAULT_ANSWERS, ...parsed };
    if (!Array.isArray(merged.representation)) merged.representation = [];
    if (!Array.isArray(merged.contexts)) merged.contexts = [];
    if (!Array.isArray(merged.order) || merged.order.length !== 3) {
      merged.order = [...DEFAULT_ANSWERS.order];
    }
    return { data: merged, notice: '' };
  } catch {
    return {
      data: { ...DEFAULT_ANSWERS },
      notice: 'Refleksi baru dimulai.',
    };
  }
}

export function E01Reflection({
  onComplete,
  onRecordWrong,
  onBackToMap,
}: E01ReflectionProps) {
  const { play, setTheme } = useGameAudio();

  const initial = loadSavedAnswers();
  const [answers, setAnswers] = useState<ReflectionAnswers>(initial.data);
  const [stepIndex, setStepIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState(initial.notice);
  const [statusSuccess, setStatusSuccess] = useState(false);
  const [orderChecked, setOrderChecked] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);

  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [dragInfo, setDragInfo] = useState<{
    fromIndex: number;
    label: string;
    x: number;
    y: number;
    hoverIndex: number | null;
  } | null>(null);

  useEffect(() => {
    setTheme('calm');
    return () => {
      setTheme('adventure');
    };
  }, [setTheme]);

  const persistAnswers = (next: ReflectionAnswers) => {
    setAnswers(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setStatusMessage('Jawaban tersimpan selama halaman terbuka.');
      setStatusSuccess(false);
    }
  };

  const updateField = <K extends keyof ReflectionAnswers>(
    key: K,
    value: ReflectionAnswers[K],
  ) => {
    persistAnswers({ ...answers, [key]: value });
  };

  const toggleListValue = (key: 'representation' | 'contexts', value: number) => {
    play('click');
    const current = answers[key];
    const exists = current.includes(value);
    const next = exists ? current.filter((v) => v !== value) : [...current, value];
    updateField(key, next);
  };

  const moveOrder = (from: number, to: number) => {
    if (from === to || to < 0 || to >= answers.order.length) return;
    const nextOrder = [...answers.order];
    const [item] = nextOrder.splice(from, 1);
    nextOrder.splice(to, 0, item);
    setOrderChecked(false);
    setStatusMessage('');
    updateField('order', nextOrder);
  };

  const detectHoverIndex = (clientY: number): number | null => {
    for (let i = 0; i < cardRefs.current.length; i += 1) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (clientY >= rect.top && clientY <= rect.bottom) {
        return i;
      }
    }
    return null;
  };

  const handlePointerDownOrder = (
    e: React.PointerEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    play('dragStart');
    setDragInfo({
      fromIndex: idx,
      label: ORDER_LABELS[answers.order[idx]],
      x: e.clientX,
      y: e.clientY,
      hoverIndex: idx,
    });
  };

  const handlePointerMoveOrder = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragInfo) return;
    const hover = detectHoverIndex(e.clientY);
    if (hover !== null && hover !== dragInfo.hoverIndex) {
      play('dragOver');
    }
    setDragInfo((prev) =>
      prev ? { ...prev, x: e.clientX, y: e.clientY, hoverIndex: hover } : null,
    );
  };

  const handlePointerUpOrder = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragInfo) return;
    const targetIdx = detectHoverIndex(e.clientY);
    const fromIdx = dragInfo.fromIndex;
    setDragInfo(null);

    if (targetIdx !== null && targetIdx !== fromIdx) {
      play('snap');
      moveOrder(fromIdx, targetIdx);
    } else {
      play('cancel');
    }
  };

  const canContinue = (): boolean => {
    switch (stepIndex) {
      case 0:
        return true;
      case 1:
        return answers.concept.trim().length >= 3;
      case 2:
        return answers.representation.length > 0;
      case 3:
        return orderChecked && answers.order.join(',') === '0,1,2';
      case 4:
        return answers.contexts.length > 0;
      case 5:
        return Boolean(answers.strategy);
      case 6:
        return Boolean(answers.mission && answers.emotion);
      case 7:
        return Boolean(answers.confidence);
      default:
        return false;
    }
  };

  const handleCheckOrder = () => {
    setOrderChecked(true);
    const isCorrect = answers.order.join(',') === '0,1,2';
    if (isCorrect) {
      play('correct');
      setStatusMessage('Urutan tepat: pahami pola, susun aturan, lalu terapkan pada contoh baru.');
      setStatusSuccess(true);
    } else {
      const msg = 'Urutan belum tepat. Atur kembali langkah-langkahnya.';
      play('wrong');
      setStatusMessage(msg);
      setStatusSuccess(false);
      setWrongCount((c) => c + 1);
      onRecordWrong({
        step: 'S21-4 · Algorithm Reflection',
        prompt: 'Urutkan langkah menemukan aturan perkalian pecahan',
        outcome: 'salah',
        feedback: msg,
        answer: {
          selected: answers.order.map((idx) => ORDER_LABELS[idx]),
          fields: [],
        },
      });
    }
  };

  const goNext = () => {
    if (!canContinue()) {
      play('hint');
      setStatusMessage('Lengkapi pilihan atau jawaban untuk melanjutkan.');
      setStatusSuccess(false);
      return;
    }

    if (stepIndex === STEPS.length - 1) {
      if (!answers.completed) {
        const completedAnswers = { ...answers, completed: true };
        persistAnswers(completedAnswers);
        play('complete');
        setStatusMessage('Refleksi Episode 1 selesai.');
        setStatusSuccess(true);

        const score = Math.max(80, 100 - wrongCount * 5);
        onComplete(
          score,
          `Menyelesaikan Ruang Refleksi Episode 1 (Keyakinan: ${completedAnswers.confidence}/5, Strategi: ${completedAnswers.strategy}).`,
          [
            'Refleksi konseptual perkalian pecahan',
            'Koneksi representasi, algoritma, dan konteks kehidupan sehari-hari',
          ],
        );
        return;
      }
      play('click');
      onBackToMap();
      return;
    }

    play('whoosh');
    setStepIndex((prev) => prev + 1);
    setOrderChecked(false);
    setStatusMessage('');
    setStatusSuccess(false);
  };

  const goPrevious = () => {
    if (stepIndex === 0) return;
    play('click');
    setStepIndex((prev) => prev - 1);
    setOrderChecked(false);
    setStatusMessage('');
    setStatusSuccess(false);
  };

  const executeReset = () => {
    play('click');
    const fresh = { ...DEFAULT_ANSWERS };
    persistAnswers(fresh);
    setStepIndex(0);
    setOrderChecked(false);
    setStatusMessage('');
    setStatusSuccess(false);
    setConfirmReset(false);
  };

  const step = STEPS[stepIndex];

  const renderStepContent = () => {
    switch (stepIndex) {
      case 0:
        return (
          <div className="flex items-center gap-4 rounded-2xl border border-violet-300/30 bg-violet-950/40 p-4 sm:p-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-violet-300/60 bg-violet-600/30 text-amber-300 shadow-md">
              <Sparkles className="h-7 w-7" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold text-white sm:text-xl">
                The Knowledge Chamber
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-violet-100 sm:text-sm">
                Renungkan konsep, model, aturan, strategi, dan keyakinanmu tentang perkalian pecahan setelah menuntaskan empat misi Episode 1.
              </p>
            </div>
          </div>
        );

      case 1:
        return (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold text-violet-100 sm:text-sm">
              Bagaimana kamu menjelaskan makna perkalian pecahan (misalnya 1/2 × 1/3) dengan kalimatmu sendiri?
            </p>
            <textarea
              rows={3}
              maxLength={500}
              value={answers.concept}
              onChange={(e) => updateField('concept', e.target.value)}
              aria-label="Jawaban refleksi konseptual"
              placeholder="Jelaskan dengan kalimatmu sendiri..."
              className="w-full rounded-xl border-2 border-violet-300/50 bg-white/95 p-2.5 text-xs text-slate-900 outline-none focus:border-amber-300 sm:text-sm"
            />
          </div>
        );

      case 2: {
        const repChoices = [
          'Lebih mudah melihat bagian tumpang tindih (irisan).',
          'Menunjukkan hubungan antar representasi.',
          'Membantu menghitung banyak bagian irisan.',
          'Lainnya (tulis alasanmu sendiri).',
        ];
        return (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold text-violet-100 sm:text-sm">
              Mengapa model visual membantu memahami perkalian pecahan?
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {repChoices.map((label, idx) => {
                const checked = answers.representation.includes(idx);
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => toggleListValue('representation', idx)}
                    aria-pressed={checked}
                    className={`flex min-h-[40px] items-center gap-2.5 rounded-xl border-2 px-3 py-1.5 text-left text-xs font-semibold transition-all ${
                      checked
                        ? 'border-amber-300 bg-violet-700/80 text-white'
                        : 'border-violet-400/40 bg-violet-950/40 text-violet-100 hover:bg-violet-900/50'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? 'border-amber-300 bg-amber-300 text-slate-900'
                          : 'border-violet-300/60'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" aria-hidden="true" />}
                    </span>
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {answers.representation.includes(3) && (
              <input
                type="text"
                maxLength={500}
                value={answers.representationOther}
                onChange={(e) => updateField('representationOther', e.target.value)}
                aria-label="Alasan lain"
                placeholder="Tulis alasanmu..."
                className="min-h-[38px] w-full rounded-xl border-2 border-amber-300/70 bg-white px-3 text-xs text-slate-900 outline-none sm:text-sm"
              />
            )}
          </div>
        );
      }

      case 3:
        return (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-violet-100 sm:text-sm">
                Urutkan langkah menemukan aturan perkalian pecahan:
              </p>
              <button
                type="button"
                onClick={handleCheckOrder}
                className="inline-flex min-h-[34px] shrink-0 items-center justify-center rounded-xl border-2 border-amber-300 bg-amber-400 px-3 text-xs font-extrabold text-slate-900 shadow-sm transition-all hover:bg-amber-300 active:scale-95"
              >
                Periksa urutan
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              {answers.order.map((val, idx) => {
                const isDragging = dragInfo?.fromIndex === idx;
                const isHover = dragInfo?.hoverIndex === idx && dragInfo.fromIndex !== idx;
                return (
                  <div
                    key={val}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    className={`flex items-center justify-between gap-2 rounded-xl border-2 px-2.5 py-1 transition-all ${
                      isDragging
                        ? 'opacity-40 border-amber-300 bg-violet-800'
                        : isHover
                          ? 'border-emerald-300 bg-violet-700/90'
                          : 'border-violet-300/50 bg-white/95 text-slate-900'
                    }`}
                  >
                    <button
                      type="button"
                      onPointerDown={(e) => handlePointerDownOrder(e, idx)}
                      onPointerMove={handlePointerMoveOrder}
                      onPointerUp={handlePointerUpOrder}
                      onPointerCancel={() => setDragInfo(null)}
                      aria-label={`${ORDER_LABELS[val]}. Seret untuk mengurutkan.`}
                      className="touch-none select-none flex min-h-[34px] flex-1 cursor-grab items-center gap-2 text-left font-bold text-slate-900 active:cursor-grabbing"
                    >
                      <GripVertical className="h-4 w-4 shrink-0 text-violet-600" aria-hidden="true" />
                      <span className="tabular-nums flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-100 text-[11px] font-extrabold text-violet-900">
                        {idx + 1}
                      </span>
                      <span className="text-xs sm:text-sm">{ORDER_LABELS[val]}</span>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          play('click');
                          moveOrder(idx, idx - 1);
                        }}
                        aria-label={`Pindahkan ${ORDER_LABELS[val]} ke atas`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 disabled:opacity-35 hover:bg-slate-100"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === answers.order.length - 1}
                        onClick={() => {
                          play('click');
                          moveOrder(idx, idx + 1);
                        }}
                        aria-label={`Pindahkan ${ORDER_LABELS[val]} ke bawah`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 disabled:opacity-35 hover:bg-slate-100"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 4: {
        const contextCards = [
          { label: 'Berbagi makanan', Icon: Utensils },
          { label: 'Mengukur bahan', Icon: Scale },
          { label: 'Waktu minum', Icon: Droplets },
          { label: 'Waktu belajar', Icon: BookOpen },
        ];
        return (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold text-violet-100 sm:text-sm">
              Situasi nyata di mana perkalian pecahan berguna:
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {contextCards.map(({ label, Icon }, idx) => {
                const picked = answers.contexts.includes(idx);
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => toggleListValue('contexts', idx)}
                    aria-pressed={picked}
                    className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl border-2 p-2 text-center text-xs font-bold transition-all ${
                      picked
                        ? 'border-amber-300 bg-violet-700 text-white shadow-md'
                        : 'border-violet-400/40 bg-violet-950/40 text-violet-100 hover:bg-violet-900/50'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              maxLength={500}
              value={answers.contextExample}
              onChange={(e) => updateField('contextExample', e.target.value)}
              aria-label="Contoh lain"
              placeholder="Contoh lain (opsional)..."
              className="min-h-[38px] w-full rounded-xl border border-violet-300/50 bg-white/95 px-3 text-xs text-slate-900 outline-none focus:border-amber-300 sm:text-sm"
            />
          </div>
        );
      }

      case 5: {
        const strategies = [
          { label: 'Model gambar area', value: 'model', Icon: Grid2x2 },
          { label: 'Mencoba contoh ulang', value: 'examples', Icon: Repeat },
          { label: 'Mencari pola', value: 'patterns', Icon: Search },
          { label: 'Menjelaskan dengan kata', value: 'words', Icon: MessageSquare },
        ];
        return (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold text-violet-100 sm:text-sm">
              Strategi yang paling membantumu selama Episode 1:
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {strategies.map(({ label, value, Icon }) => {
                const picked = answers.strategy === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      play('click');
                      updateField('strategy', value);
                    }}
                    aria-pressed={picked}
                    className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl border-2 p-2 text-center text-xs font-bold transition-all ${
                      picked
                        ? 'border-amber-300 bg-violet-700 text-white shadow-md'
                        : 'border-violet-400/40 bg-violet-950/40 text-violet-100 hover:bg-violet-900/50'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              maxLength={500}
              value={answers.strategyNote}
              onChange={(e) => updateField('strategyNote', e.target.value)}
              aria-label="Ceritakan strategimu"
              placeholder="Ceritakan caramu (opsional)..."
              className="min-h-[38px] w-full rounded-xl border border-violet-300/50 bg-white/95 px-3 text-xs text-slate-900 outline-none focus:border-amber-300 sm:text-sm"
            />
          </div>
        );
      }

      case 6: {
        const missions = [
          ['Misi 1 · The Lost Garden', 'mission-1'],
          ['Misi 2 · Crystal Mosaic', 'mission-2'],
          ['Misi 3 · Ancient Pattern', 'mission-3'],
          ['Misi 4 · Harvest Festival', 'mission-4'],
        ] as const;
        const emotions = [
          ['Sangat yakin', 'very-confident'],
          ['Cukup yakin', 'confident'],
          ['Biasa saja', 'neutral'],
          ['Agak ragu', 'unsure'],
          ['Sangat ragu', 'very-unsure'],
        ] as const;
        return (
          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-bold text-amber-200 uppercase">
                  Misi paling menantang:
                </p>
                <div className="mt-1 grid grid-cols-2 gap-1.5">
                  {missions.map(([label, val]) => {
                    const picked = answers.mission === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => {
                          play('click');
                          updateField('mission', val);
                        }}
                        aria-pressed={picked}
                        className={`min-h-[36px] rounded-xl border-2 px-2 py-1 text-[11px] font-bold transition-all ${
                          picked
                            ? 'border-amber-300 bg-violet-700 text-white'
                            : 'border-violet-400/40 bg-violet-950/40 text-violet-100 hover:bg-violet-900/50'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold text-amber-200 uppercase">Perasaan saat belajar:</p>
                <div className="mt-1 grid grid-cols-3 gap-1.5 sm:grid-cols-2">
                  {emotions.map(([label, val]) => {
                    const picked = answers.emotion === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => {
                          play('click');
                          updateField('emotion', val);
                        }}
                        aria-pressed={picked}
                        className={`min-h-[34px] rounded-xl border-2 px-2 py-1 text-[11px] font-bold transition-all ${
                          picked
                            ? 'border-amber-300 bg-violet-700 text-white'
                            : 'border-violet-400/40 bg-violet-950/40 text-violet-100 hover:bg-violet-900/50'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <input
              type="text"
              maxLength={500}
              value={answers.affectiveNote}
              onChange={(e) => updateField('affectiveNote', e.target.value)}
              aria-label="Alasan merasa ragu"
              placeholder="Catatan tambahan (opsional)..."
              className="min-h-[36px] w-full rounded-xl border border-violet-300/50 bg-white/95 px-3 text-xs text-slate-900 outline-none focus:border-amber-300"
            />
          </div>
        );
      }

      default: {
        const levels = [
          ['1 · Masih ragu', '1'],
          ['2 · Kurang yakin', '2'],
          ['3 · Cukup yakin', '3'],
          ['4 · Yakin', '4'],
          ['5 · Sangat yakin', '5'],
        ] as const;
        return (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold text-violet-100 sm:text-sm">
              Seberapa yakin kamu memahami makna dan aturan perkalian pecahan?
            </p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
              {levels.map(([label, val]) => {
                const picked = answers.confidence === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      play('click');
                      updateField('confidence', val);
                    }}
                    aria-pressed={picked}
                    className={`min-h-[42px] rounded-xl border-2 px-2 py-1.5 text-center text-xs font-extrabold transition-all ${
                      picked
                        ? 'border-amber-300 bg-emerald-600 text-white shadow-md'
                        : 'border-violet-400/40 bg-violet-950/40 text-violet-100 hover:bg-violet-900/50'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              maxLength={500}
              value={answers.closingNote}
              onChange={(e) => updateField('closingNote', e.target.value)}
              aria-label="Catatan penutup (opsional)"
              placeholder="Hal penting yang dipelajari (opsional)..."
              className="min-h-[38px] w-full rounded-xl border border-violet-300/50 bg-white/95 px-3 text-xs text-slate-900 outline-none focus:border-amber-300 sm:text-sm"
            />
          </div>
        );
      }
    }
  };

  const nextLabel =
    stepIndex === 0
      ? 'Mulai refleksi'
      : stepIndex === STEPS.length - 1
        ? answers.completed
          ? 'Kembali ke peta'
          : 'Tutup refleksi'
        : 'Lanjut';

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-5xl flex-col justify-center safe-px py-1.5 sm:px-6 sm:py-3">
      <div className="flex max-h-full flex-col justify-between overflow-hidden rounded-3xl border-2 border-violet-300/60 bg-gradient-to-b from-[#2E1065] via-[#3B0764] to-[#1E1B4B] p-3.5 text-white shadow-2xl sm:p-5">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-violet-400/30 pb-2.5">
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-wider text-amber-300 uppercase">
              Ruang Refleksi · Episode 1
            </p>
            <h2 className="font-display truncate text-base font-extrabold text-white sm:text-xl">
              The Knowledge Chamber
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              play('click');
              setConfirmReset(true);
            }}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl border border-violet-300/40 bg-violet-900/60 px-3 text-xs font-bold text-violet-100 hover:bg-violet-800"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ulangi</span>
          </button>
        </div>

        {/* Inline Reset Confirmation */}
        {confirmReset && (
          <div className="mt-2 flex shrink-0 items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-950/80 px-3 py-2">
            <p className="text-xs font-semibold text-amber-100">
              Hapus jawaban dan mulai ulang?
            </p>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  play('click');
                  setConfirmReset(false);
                }}
                className="min-h-[30px] rounded-lg border border-white/30 px-2.5 text-xs font-bold text-white"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={executeReset}
                className="min-h-[30px] rounded-lg bg-rose-600 px-2.5 text-xs font-bold text-white"
              >
                Ya, hapus
              </button>
            </div>
          </div>
        )}

        {/* Step Header & Progress */}
        <div className="mt-2 shrink-0">
          <div className="flex items-center justify-between text-[11px] font-bold text-violet-200">
            <span>{step.title}</span>
            <span className="tabular-nums text-amber-300">
              {step.id} · {stepIndex + 1} dari {STEPS.length}
            </span>
          </div>
          <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-violet-950">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Step Body */}
        <div className="my-2.5 min-h-0">{renderStepContent()}</div>

        {/* Status Message */}
        {statusMessage && (
          <p
            id="reflection-status"
            role="status"
            aria-live="polite"
            className={`mb-2 shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
              statusSuccess
                ? 'border-emerald-300/60 bg-emerald-950/70 text-emerald-100'
                : 'border-rose-300/60 bg-rose-950/70 text-rose-100'
            }`}
          >
            {statusMessage}
          </p>
        )}

        {/* Navigation Controls */}
        <nav
          aria-label="Navigasi refleksi"
          className="flex shrink-0 items-center justify-between gap-2 border-t border-violet-400/30 pt-2.5"
        >
          <button
            type="button"
            disabled={stepIndex === 0}
            onClick={goPrevious}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-violet-300/40 bg-violet-900/60 px-3.5 text-xs font-bold text-white disabled:opacity-35 hover:bg-violet-800 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Sebelumnya</span>
          </button>

          <button
            type="button"
            onClick={goNext}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-extrabold transition-all sm:text-sm ${
              canContinue()
                ? 'bg-emerald-500 text-white shadow-md hover:bg-emerald-400 active:scale-95'
                : 'bg-violet-800/70 text-violet-200'
            }`}
          >
            <span>{nextLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </nav>
      </div>

      {dragInfo && (
        <div
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-2xl border-2 border-amber-300 bg-violet-800 px-4 py-2 text-xs font-extrabold text-white shadow-2xl"
          style={{ left: dragInfo.x, top: dragInfo.y }}
        >
          {dragInfo.label}
        </div>
      )}
    </div>
  );
}
