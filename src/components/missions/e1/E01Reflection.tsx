import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  GripVertical,
  RotateCcw,
  Sparkles,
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
  { id: 'S21-1', title: 'Welcome to the Reflection Chamber' },
  { id: 'S21-2', title: 'Conceptual Reflection' },
  { id: 'S21-3', title: 'Representation Reflection' },
  { id: 'S21-4', title: 'Algorithm Reflection' },
  { id: 'S21-5', title: 'Contextual Reflection' },
  { id: 'S21-6', title: 'Strategy Reflection' },
  { id: 'S21-7', title: 'Affective Reflection' },
  { id: 'S21-8', title: 'Confidence Check & Closing' },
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
      notice: 'Data refleksi tersimpan tidak dapat dibaca. Refleksi baru dimulai.',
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

  // Pointer Events reorder state for S21-4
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
      setStatusMessage('Jawaban tersimpan hanya selama halaman ini terbuka.');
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
      setStatusMessage(
        'Urutannya tepat: pahami pola, susun aturan, lalu terapkan pada contoh baru.',
      );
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
      setStatusMessage('Lengkapi pilihan atau jawaban pada layar ini untuk melanjutkan.');
      setStatusSuccess(false);
      return;
    }

    if (stepIndex === STEPS.length - 1) {
      if (!answers.completed) {
        const completedAnswers = { ...answers, completed: true };
        persistAnswers(completedAnswers);
        play('complete');
        setStatusMessage(
          'Refleksi Episode 1 selesai. Terima kasih sudah merenungkan perjalanan belajarmu!',
        );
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
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-violet-600/30 border-2 border-violet-300/60 text-amber-300 shadow-lg">
              <Sparkles className="h-10 w-10" aria-hidden="true" />
            </div>
            <h3 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              Selamat Datang di The Knowledge Chamber
            </h3>
            <p className="max-w-lg text-sm leading-relaxed text-violet-100 sm:text-base">
              Kamu telah menyelesaikan empat misi Episode 1. Sekarang mari kita renungkan konsep, representasi, aturan, strategi, serta keyakinanmu tentang perkalian pecahan.
            </p>
          </div>
        );

      case 1:
        return (
          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold text-violet-100">
              Bagaimana kamu menjelaskan makna perkalian pecahan (misalnya 1/2 × 1/3) kepada temanmu dengan kalimatmu sendiri?
            </p>
            <textarea
              rows={4}
              maxLength={500}
              value={answers.concept}
              onChange={(e) => updateField('concept', e.target.value)}
              aria-label="Jawaban refleksi konseptual"
              placeholder="Jelaskan dengan kalimatmu sendiri ..."
              className="w-full rounded-2xl border-2 border-violet-300/50 bg-white/95 p-3.5 text-sm text-slate-900 outline-none focus:border-amber-300"
            />
          </div>
        );

      case 2: {
        const repChoices = [
          'Lebih mudah melihat bagian yang saling tumpang tindih (irisan).',
          'Menunjukkan hubungan yang jelas antara berbagai representasi.',
          'Membantu menghitung banyaknya bagian yang menjadi irisan.',
          'Lainnya (tulis alasanmu sendiri).',
        ];
        return (
          <div className="flex flex-col gap-2.5">
            <p className="text-sm font-semibold text-violet-100">
              Mengapa model visual (petak/mosaik) membantumu memahami perkalian pecahan? (Boleh pilih lebih dari satu)
            </p>
            {repChoices.map((label, idx) => {
              const checked = answers.representation.includes(idx);
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => toggleListValue('representation', idx)}
                  aria-pressed={checked}
                  className={`flex min-h-[48px] items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-semibold transition-all ${
                    checked
                      ? 'border-amber-300 bg-violet-700/80 text-white'
                      : 'border-violet-400/40 bg-violet-950/40 text-violet-100 hover:bg-violet-900/50'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                      checked
                        ? 'border-amber-300 bg-amber-300 text-slate-900'
                        : 'border-violet-300/60'
                    }`}
                  >
                    {checked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  </span>
                  <span>{label}</span>
                </button>
              );
            })}

            {answers.representation.includes(3) && (
              <input
                type="text"
                maxLength={500}
                value={answers.representationOther}
                onChange={(e) => updateField('representationOther', e.target.value)}
                aria-label="Alasan lain"
                placeholder="Tulis alasanmu..."
                className="mt-1 min-h-[46px] w-full rounded-xl border-2 border-amber-300/70 bg-white px-3.5 text-sm text-slate-900 outline-none"
              />
            )}
          </div>
        );
      }

      case 3:
        return (
          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold text-violet-100">
              Urutkan langkah menemukan aturan perkalian pecahan dari awal hingga akhir (seret kartu atau tekan panah atas/bawah):
            </p>

            <div className="flex flex-col gap-2.5">
              {answers.order.map((val, idx) => {
                const isDragging = dragInfo?.fromIndex === idx;
                const isHover = dragInfo?.hoverIndex === idx && dragInfo.fromIndex !== idx;
                return (
                  <div
                    key={val}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    className={`flex items-center justify-between gap-2 rounded-2xl border-2 p-2.5 transition-all ${
                      isDragging
                        ? 'opacity-40 border-amber-300 bg-violet-800'
                        : isHover
                          ? 'border-emerald-300 bg-violet-700/90 scale-[1.01]'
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
                      className="touch-none select-none flex min-h-[44px] flex-1 cursor-grab items-center gap-2.5 text-left font-bold text-slate-900 active:cursor-grabbing"
                    >
                      <GripVertical className="h-5 w-5 shrink-0 text-violet-600" aria-hidden="true" />
                      <span className="tabular-nums flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-extrabold text-violet-900">
                        {idx + 1}
                      </span>
                      <span className="text-sm">{ORDER_LABELS[val]}</span>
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
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 disabled:opacity-35 hover:bg-slate-100"
                      >
                        <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === answers.order.length - 1}
                        onClick={() => {
                          play('click');
                          moveOrder(idx, idx + 1);
                        }}
                        aria-label={`Pindahkan ${ORDER_LABELS[val]} ke bawah`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 disabled:opacity-35 hover:bg-slate-100"
                      >
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleCheckOrder}
              className="mt-1 inline-flex min-h-[46px] items-center justify-center self-start rounded-2xl border-2 border-amber-300 bg-amber-400 px-5 text-sm font-extrabold text-slate-900 shadow-sm transition-all hover:bg-amber-300 active:scale-95"
            >
              Periksa urutan
            </button>
          </div>
        );

      case 4: {
        const contextCards = [
          { label: 'Berbagi makanan', icon: '🍕' },
          { label: 'Mengukur bahan', icon: '🥣' },
          { label: 'Waktu minum', icon: '💧' },
          { label: 'Waktu belajar', icon: '📚' },
        ];
        return (
          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold text-violet-100">
              Dalam situasi apa perkalian pecahan berguna di kehidupan sehari-hari?
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {contextCards.map((card, idx) => {
                const picked = answers.contexts.includes(idx);
                return (
                  <button
                    key={card.label}
                    type="button"
                    onClick={() => toggleListValue('contexts', idx)}
                    aria-pressed={picked}
                    className={`flex min-h-[88px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 p-3 text-center text-xs font-bold transition-all ${
                      picked
                        ? 'border-amber-300 bg-violet-700 text-white shadow-md'
                        : 'border-violet-400/40 bg-violet-950/40 text-violet-100 hover:bg-violet-900/50'
                    }`}
                  >
                    <span className="text-2xl" aria-hidden="true">
                      {card.icon}
                    </span>
                    <span>{card.label}</span>
                  </button>
                );
              })}
            </div>
            <textarea
              rows={2}
              maxLength={500}
              value={answers.contextExample}
              onChange={(e) => updateField('contextExample', e.target.value)}
              aria-label="Contoh lain"
              placeholder="Tuliskan contohmu di sini... (opsional)"
              className="w-full rounded-2xl border border-violet-300/50 bg-white/95 p-3 text-sm text-slate-900 outline-none focus:border-amber-300"
            />
          </div>
        );
      }

      case 5: {
        const strategies = [
          { label: 'Membuat gambar (area model)', value: 'model', icon: '🟩' },
          { label: 'Mencoba contoh berkali-kali', value: 'examples', icon: '🔁' },
          { label: 'Mencari pola', value: 'patterns', icon: '🔍' },
          { label: 'Menjelaskan dengan kata-kata', value: 'words', icon: '💬' },
        ];
        return (
          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold text-violet-100">
              Strategi apa yang paling membantumu selama Episode 1?
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {strategies.map((item) => {
                const picked = answers.strategy === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => {
                      play('click');
                      updateField('strategy', item.value);
                    }}
                    aria-pressed={picked}
                    className={`flex min-h-[88px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 p-3 text-center text-xs font-bold transition-all ${
                      picked
                        ? 'border-amber-300 bg-violet-700 text-white shadow-md'
                        : 'border-violet-400/40 bg-violet-950/40 text-violet-100 hover:bg-violet-900/50'
                    }`}
                  >
                    <span className="text-2xl" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
            <textarea
              rows={2}
              maxLength={500}
              value={answers.strategyNote}
              onChange={(e) => updateField('strategyNote', e.target.value)}
              aria-label="Ceritakan strategimu"
              placeholder="Ceritakan caramu... (opsional)"
              className="w-full rounded-2xl border border-violet-300/50 bg-white/95 p-3 text-sm text-slate-900 outline-none focus:border-amber-300"
            />
          </div>
        );
      }

      case 6: {
        const missions = [
          ['Misi 1: The Lost Garden', 'mission-1'],
          ['Misi 2: Crystal Mosaic', 'mission-2'],
          ['Misi 3: Ancient Pattern', 'mission-3'],
          ['Misi 4: Harvest Festival', 'mission-4'],
        ] as const;
        const emotions = [
          ['Sangat percaya diri', 'very-confident', '😄'],
          ['Cukup percaya diri', 'confident', '🙂'],
          ['Biasa saja', 'neutral', '😐'],
          ['Agak ragu', 'unsure', '😕'],
          ['Sangat ragu', 'very-unsure', '😟'],
        ] as const;
        return (
          <div className="flex flex-col gap-3">
            <div>
              <p className="text-xs font-bold text-amber-200 uppercase">
                Misi yang paling diragukan / menantang:
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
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
                      className={`min-h-[48px] rounded-xl border-2 px-3 py-2 text-xs font-bold transition-all ${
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
              <p className="text-xs font-bold text-amber-200 uppercase">Tingkat keyakinanmu:</p>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {emotions.map(([label, val, emoji]) => {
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
                      className={`flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-xl border-2 p-2 text-center text-[11px] font-bold transition-all ${
                        picked
                          ? 'border-amber-300 bg-violet-700 text-white'
                          : 'border-violet-400/40 bg-violet-950/40 text-violet-100 hover:bg-violet-900/50'
                      }`}
                    >
                      <span className="text-lg" aria-hidden="true">
                        {emoji}
                      </span>
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <textarea
              rows={2}
              maxLength={500}
              value={answers.affectiveNote}
              onChange={(e) => updateField('affectiveNote', e.target.value)}
              aria-label="Alasan merasa ragu"
              placeholder="Tuliskan alasannya di sini ... (opsional)"
              className="w-full rounded-2xl border border-violet-300/50 bg-white/95 p-3 text-sm text-slate-900 outline-none focus:border-amber-300"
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
          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold text-violet-100">
              Seberapa yakin kamu sekarang memahami makna dan aturan perkalian pecahan?
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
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
                    className={`min-h-[54px] rounded-2xl border-2 px-2 py-2 text-center text-xs font-extrabold transition-all ${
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
            <textarea
              rows={2}
              maxLength={500}
              value={answers.closingNote}
              onChange={(e) => updateField('closingNote', e.target.value)}
              aria-label="Catatan penutup (opsional)"
              placeholder="Apa hal penting yang kamu pelajari? (opsional)"
              className="w-full rounded-2xl border border-violet-300/50 bg-white/95 p-3 text-sm text-slate-900 outline-none focus:border-amber-300"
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
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 safe-px py-4 sm:px-6 sm:py-6">
      <div className="overflow-hidden rounded-3xl border-2 border-violet-300/60 bg-gradient-to-b from-[#2E1065] via-[#3B0764] to-[#1E1B4B] p-5 text-white shadow-2xl sm:p-7">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-violet-400/30 pb-4">
          <div>
            <p className="text-xs font-bold tracking-wider text-amber-300 uppercase">
              Ruang Refleksi · Episode 1
            </p>
            <h2 className="font-display mt-0.5 text-xl font-extrabold text-white sm:text-2xl">
              The Knowledge Chamber
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              play('click');
              setConfirmReset(true);
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-violet-300/40 bg-violet-900/60 px-3.5 text-xs font-bold text-violet-100 hover:bg-violet-800"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Ulangi refleksi</span>
          </button>
        </div>

        {/* Inline Reset Confirmation */}
        {confirmReset && (
          <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-950/80 p-3.5 sm:flex-row sm:items-center">
            <p className="text-xs font-semibold text-amber-100">
              Hapus semua jawaban refleksi dan mulai dari awal?
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  play('click');
                  setConfirmReset(false);
                }}
                className="min-h-[40px] rounded-xl border border-white/30 px-3 text-xs font-bold text-white"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={executeReset}
                className="min-h-[40px] rounded-xl bg-rose-600 px-3 text-xs font-bold text-white"
              >
                Ya, hapus &amp; ulangi
              </button>
            </div>
          </div>
        )}

        {/* Step Header & Progress */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-bold text-violet-200">
            <span>{step.title}</span>
            <span className="tabular-nums text-amber-300">
              {step.id} · {stepIndex + 1} dari {STEPS.length}
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-violet-950">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Step Body */}
        <div className="mt-5">{renderStepContent()}</div>

        {/* Status Message */}
        {statusMessage && (
          <p
            id="reflection-status"
            role="status"
            aria-live="polite"
            className={`mt-4 rounded-2xl border px-4 py-3 text-sm font-semibold ${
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
          className="mt-6 flex items-center justify-between gap-3 border-t border-violet-400/30 pt-4"
        >
          <button
            type="button"
            disabled={stepIndex === 0}
            onClick={goPrevious}
            className="inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl border border-violet-300/40 bg-violet-900/60 px-4 text-sm font-bold text-white disabled:opacity-35 hover:bg-violet-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Sebelumnya</span>
          </button>

          <button
            type="button"
            onClick={goNext}
            className={`inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-5 text-sm font-extrabold transition-all ${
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

      {/* Pointer Drag Floating Ghost for S21-4 */}
      {dragInfo && (
        <div
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-2xl border-2 border-amber-300 bg-violet-800 px-4 py-2.5 text-sm font-extrabold text-white shadow-2xl"
          style={{ left: dragInfo.x, top: dragInfo.y }}
        >
          {dragInfo.label}
        </div>
      )}
    </div>
  );
}
