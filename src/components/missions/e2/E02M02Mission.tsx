import React, { useRef, useState } from 'react';
import { Check, GripHorizontal } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';

interface E02M02MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
}

const STEPS = [
  {
    id: 'S06',
    label: 'OBSERVING THE REPRESENTATIONS',
    kicker: 'MISI 2 · OBSERVING THE REPRESENTATIONS',
    icon: '🔎',
    title: 'Mengamati representasi',
    description:
      'Amati model area, ekspresi simbolik, dan makna verbal. Ketiganya menyatakan situasi pembagian yang sama.',
    caption: 'S06 · Mengamati representasi',
    total: 1,
  },
  {
    id: 'S07',
    label: 'MATCHING THE REPRESENTATIONS',
    kicker: 'MISI 2 · MATCHING THE REPRESENTATIONS',
    icon: '🧩',
    title: 'Mencocokkan representasi',
    description:
      'Pilih satu model, ekspresi, dan kalimat yang menyatakan situasi sama. Cocokkan ketiga kelompok.',
    caption: 'S07 · Mencocokkan representasi',
    total: 3,
  },
  {
    id: 'S08',
    label: 'IDENTIFYING THE ROLES',
    kicker: 'MISI 2 · IDENTIFYING THE ROLES',
    icon: '⚖️',
    title: 'Mengenali peran bilangan',
    description:
      'Tempatkan 3/4 sebagai kuantitas yang diukur dan 1/4 sebagai ukuran satu unit.',
    caption: 'S08 · Mengenali peran bilangan',
    total: 2,
  },
  {
    id: 'S09',
    label: 'DIFFERENT FORMS, SAME MEANING',
    kicker: 'MISI 2 · DIFFERENT FORMS, SAME MEANING',
    icon: '🔷',
    title: 'Berbagai bentuk, makna yang sama',
    description: 'Pilih semua representasi yang menyatakan 3/4 ÷ 1/8.',
    caption: 'S09 · Berbagai bentuk, makna yang sama',
    total: 4,
  },
  {
    id: 'S10',
    label: 'MISSION 2 REFLECTION',
    kicker: 'MISI 2 · REFLEKSI',
    icon: '🌟',
    title: 'Refleksi Misi 2',
    description:
      'Ceritakan kembali peran bilangan dalam pembagian pecahan dan bagaimana model gambar membantu.',
    caption: 'S10 · Refleksi Misi 2',
    total: 2,
  },
] as const;

const MODEL_CARDS = [
  { value: '1/4', filled: 1, label: 'Model area: 1/4' },
  { value: '3/4', filled: 3, label: 'Model area: 3/4' },
  { value: '2/4', filled: 2, label: 'Model area: 2/4' },
] as const;

const EXPRESSION_CARDS = [
  { value: '1/4', expr: '1/4 ÷ 1/4', label: 'Ekspresi: 1/4 dibagi 1/4' },
  { value: '3/4', expr: '3/4 ÷ 1/4', label: 'Ekspresi: 3/4 dibagi 1/4' },
  { value: '2/4', expr: '2/4 ÷ 1/4', label: 'Ekspresi: 2/4 dibagi 1/4' },
] as const;

const VERBAL_CARDS = [
  { value: '3/4', text: 'Banyak unit 1/4 dalam 3/4', label: 'Makna verbal: banyak unit 1/4 dalam 3/4' },
  { value: '2/4', text: 'Banyak unit 1/4 dalam 2/4', label: 'Makna verbal: banyak unit 1/4 dalam 2/4' },
  { value: '1/4', text: 'Banyak unit 1/4 dalam 1/4', label: 'Makna verbal: banyak unit 1/4 dalam 1/4' },
] as const;

const S09_FORMS = [
  {
    id: '0',
    kind: 'Simbolik',
    label: 'Bentuk simbolik: 3/4 dibagi 1/8 sama dengan 6',
    headline: '3/4 ÷ 1/8 = 6',
  },
  {
    id: '1',
    kind: 'Model Area',
    label: 'Model area: enam potongan 1/8 membentuk 3/4',
    headline: 'Enam potongan 1/8 membentuk 3/4',
  },
  {
    id: '2',
    kind: 'Garis Bilangan',
    label: 'Garis bilangan: enam lompatan 1/8 mencapai 3/4',
    headline: 'Enam lompatan 1/8 mencapai 3/4',
  },
  {
    id: '3',
    kind: 'Makna Verbal',
    label: 'Makna verbal: ada enam unit 1/8 dalam 3/4',
    headline: 'Ada enam unit berukuran 1/8 di dalam 3/4',
  },
] as const;

function FractionStripSvg({
  parts,
  filled,
  accent = '#0284c7',
}: {
  parts: number;
  filled: number;
  accent?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${parts * 28} 26`}
      className="h-6 w-full max-w-[190px]"
      aria-hidden="true"
    >
      {Array.from({ length: parts }, (_, idx) => (
        <rect
          key={idx}
          x={idx * 28 + 1.5}
          y={2}
          width={25}
          height={22}
          rx={4}
          fill={idx < filled ? accent : '#f1f5f9'}
          stroke={idx < filled ? '#0369a1' : '#cbd5e1'}
          strokeWidth={1.5}
        />
      ))}
    </svg>
  );
}

function NumberLineJumpSvg() {
  return (
    <svg viewBox="0 0 260 64" className="h-14 w-full" aria-hidden="true">
      <line x1="16" y1="44" x2="244" y2="44" stroke="#64748b" strokeWidth="2" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((tick) => {
        const x = 16 + tick * 28.5;
        return (
          <g key={tick}>
            <line x1={x} y1="39" x2={x} y2="49" stroke="#334155" strokeWidth="1.5" />
            {(tick === 0 || tick === 6 || tick === 8) && (
              <text
                x={x}
                y="61"
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#0f172a"
              >
                {tick === 0 ? '0' : tick === 6 ? '3/4' : '1'}
              </text>
            )}
          </g>
        );
      })}
      {[0, 1, 2, 3, 4, 5].map((hop) => {
        const x1 = 16 + hop * 28.5;
        const x2 = x1 + 28.5;
        const mid = (x1 + x2) / 2;
        return (
          <path
            key={hop}
            d={`M ${x1} 40 Q ${mid} 14 ${x2} 40`}
            fill="none"
            stroke="#0284c7"
            strokeWidth="2"
          />
        );
      })}
    </svg>
  );
}

export function E02M02Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
}: E02M02MissionProps) {
  const { play } = useGameAudio();

  const [stepIndex, setStepIndex] = useState(0);
  const [locked, setLocked] = useState(false);
  const [finished, setFinished] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // S07 matching state
  const [matchSelections, setMatchSelections] = useState<{
    model: string | null;
    expression: string | null;
    verbal: string | null;
  }>({ model: null, expression: null, verbal: null });
  const [matchedValues, setMatchedValues] = useState<Set<string>>(() => new Set());

  // S08 role placement state (Pointer Events + tap fallback)
  const [activeRoleCard, setActiveRoleCard] = useState<string>('');
  const [rolePlacements, setRolePlacements] = useState<{ dividend: string; divisor: string }>({
    dividend: '',
    divisor: '',
  });
  const dividendRef = useRef<HTMLButtonElement>(null);
  const divisorRef = useRef<HTMLButtonElement>(null);
  const [dragInfo, setDragInfo] = useState<{
    value: string;
    x: number;
    y: number;
    startX: number;
    startY: number;
    hoverTarget: 'dividend' | 'divisor' | null;
    moved: boolean;
  } | null>(null);

  // S09 multiple choice
  const [selectedForms, setSelectedForms] = useState<Set<string>>(() => new Set());

  // S10 reflection
  const [reflections, setReflections] = useState(['', '']);

  const step = STEPS[stepIndex];

  const detectHoverTarget = (clientX: number, clientY: number): 'dividend' | 'divisor' | null => {
    const checkRect = (el: HTMLButtonElement | null): boolean => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
    };
    if (checkRect(dividendRef.current)) return 'dividend';
    if (checkRect(divisorRef.current)) return 'divisor';
    return null;
  };

  const handlePointerDownRole = (e: React.PointerEvent<HTMLButtonElement>, value: string) => {
    if (locked || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    play('dragStart');
    setDragInfo({
      value,
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      hoverTarget: detectHoverTarget(e.clientX, e.clientY),
      moved: false,
    });
  };

  const handlePointerMoveRole = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragInfo) return;
    const target = detectHoverTarget(e.clientX, e.clientY);
    if (target && target !== dragInfo.hoverTarget) {
      play('dragOver');
    }
    setDragInfo((prev) =>
      prev
        ? {
            ...prev,
            x: e.clientX,
            y: e.clientY,
            hoverTarget: target,
            moved:
              prev.moved || Math.hypot(e.clientX - prev.startX, e.clientY - prev.startY) > 5,
          }
        : null,
    );
  };

  const handlePointerUpRole = (e: React.PointerEvent<HTMLButtonElement>, value: string) => {
    if (!dragInfo) return;
    const target = detectHoverTarget(e.clientX, e.clientY);
    const wasMoved = dragInfo.moved;
    setDragInfo(null);

    if (target) {
      play('snap');
      setRolePlacements((prev) => ({ ...prev, [target]: value }));
      setActiveRoleCard('');
      setFeedback(null);
    } else if (wasMoved) {
      play('cancel');
    } else {
      play('click');
      setActiveRoleCard((prev) => (prev === value ? '' : value));
      setFeedback(null);
    }
  };

  const handlePointerCancelRole = () => {
    if (dragInfo) {
      play('cancel');
      setDragInfo(null);
    }
  };

  const placeRoleTap = (role: 'dividend' | 'divisor') => {
    if (locked || !activeRoleCard) return;
    play('snap');
    setRolePlacements((prev) => ({ ...prev, [role]: activeRoleCard }));
    setActiveRoleCard('');
    setFeedback(null);
  };

  const completeStep = (message: string) => {
    setLocked(true);
    play(stepIndex === STEPS.length - 1 ? 'complete' : 'correct');
    setFeedback({ message, isSuccess: true });

    if (stepIndex === STEPS.length - 1) {
      setFinished(true);
      const score = Math.max(70, 100 - wrongCount * 5);
      onComplete(
        score,
        `Menghubungkan model area, garis bilangan, ekspresi simbolik, peran bilangan (3/4 ÷ 1/4 dan 3/4 ÷ 1/8 = 6), serta refleksi Misi 2.`,
        [
          'Menghubungkan model area, garis bilangan, dan ekspresi pembagian',
          'Mengidentifikasi kuantitas yang diukur dan ukuran satu unit',
        ],
      );
    }
  };

  const recordWrong = (
    message: string,
    selectedLabels: string[],
    fields: Array<{ label: string; value: string }> = [],
  ) => {
    setWrongCount((prev) => prev + 1);
    play('wrong');
    setFeedback({ message, isSuccess: false });
    onRecordWrong({
      step: `${step.id} · ${step.title}`,
      prompt: step.description,
      outcome: 'salah',
      feedback: message,
      answer: {
        selected: selectedLabels,
        fields,
      },
    });
  };

  const handleAction = () => {
    if (finished) {
      onBackToMap();
      return;
    }

    if (locked) {
      play('whoosh');
      setStepIndex((prev) => prev + 1);
      setLocked(false);
      setFeedback(null);
      return;
    }

    if (stepIndex === 0) {
      completeStep('Tepat! Ketiga representasi menjelaskan pembagian sebagai pengukuran.');
      return;
    }

    if (stepIndex === 1) {
      if (matchedValues.size === 3) {
        completeStep('Bagus! Model, ekspresi, dan makna verbal kini terhubung dengan tepat.');
        return;
      }
      const { model, expression, verbal } = matchSelections;
      if (!model || !expression || !verbal) {
        recordWrong(
          'Pilih satu kartu dari setiap kolom: model, ekspresi, dan makna verbal.',
          [model ?? '-', expression ?? '-', verbal ?? '-'],
        );
        return;
      }
      if (model === expression && expression === verbal) {
        const nextMatched = new Set(matchedValues);
        nextMatched.add(model);
        setMatchedValues(nextMatched);
        setMatchSelections({ model: null, expression: null, verbal: null });
        if (nextMatched.size === 3) {
          completeStep(
            'Bagus! Ketiga representasi sudah menunjukkan situasi pembagian yang sama.',
          );
        } else {
          play('correct');
          setFeedback({
            message: 'Pasangan tepat! Lanjutkan mencocokkan situasi berikutnya.',
            isSuccess: true,
          });
        }
        return;
      }
      recordWrong(
        'Belum cocok. Periksa kembali jumlah bagian pada model, ekspresi, dan kalimatnya.',
        [`Model: ${model}`, `Ekspresi: ${expression}`, `Verbal: ${verbal}`],
      );
      return;
    }

    if (stepIndex === 2) {
      if (rolePlacements.dividend === '3/4' && rolePlacements.divisor === '1/4') {
        completeStep(
          'Tepat! 3/4 adalah kuantitas yang diukur, sedangkan 1/4 adalah ukuran satu unit.',
        );
      } else {
        recordWrong(
          'Perhatikan peran bilangan: 3/4 menunjukkan kuantitas yang diukur, sedangkan 1/4 menentukan ukuran satu unit.',
          [],
          [
            { label: 'Kuantitas yang diukur', value: rolePlacements.dividend || '-' },
            { label: 'Ukuran satu unit', value: rolePlacements.divisor || '-' },
          ],
        );
      }
      return;
    }

    if (stepIndex === 3) {
      if (selectedForms.size === 4) {
        completeStep(
          'Tepat! Model area, garis bilangan, makna verbal, dan ekspresi simbolik menyatakan 3/4 ÷ 1/8 = 6.',
        );
      } else {
        recordWrong(
          `Pilih semua bentuk yang menyatakan 3/4 ÷ 1/8. Periksa model, garis bilangan, kalimat, dan simbol (${selectedForms.size} dari 4).`,
          Array.from(selectedForms).map((idx) => S09_FORMS[Number(idx)].kind),
        );
      }
      return;
    }

    if (reflections.every((field) => field.trim().length >= 5)) {
      completeStep(
        'Refleksi tersimpan. Kamu berhasil menghubungkan berbagai representasi pembagian pecahan.',
      );
    } else {
      recordWrong('Lengkapi kedua jawaban refleksi dengan satu kalimat singkat.', [], [
        { label: 'Peran bilangan pertama', value: reflections[0].trim() || '-' },
        { label: 'Manfaat model gambar', value: reflections[1].trim() || '-' },
      ]);
    }
  };

  const handleRestart = () => {
    setStepIndex(0);
    setLocked(false);
    setFinished(false);
    setWrongCount(0);
    setFeedback(null);
    setMatchSelections({ model: null, expression: null, verbal: null });
    setMatchedValues(new Set());
    setActiveRoleCard('');
    setRolePlacements({ dividend: '', divisor: '' });
    setSelectedForms(new Set());
    setReflections(['', '']);
  };

  const progress = (() => {
    if (stepIndex === 0) return { count: Number(locked), total: 1 };
    if (stepIndex === 1) return { count: matchedValues.size, total: 3 };
    if (stepIndex === 2) {
      return {
        count: Number(Boolean(rolePlacements.dividend)) + Number(Boolean(rolePlacements.divisor)),
        total: 2,
      };
    }
    if (stepIndex === 3) return { count: selectedForms.size, total: 4 };
    return {
      count: reflections.filter((field) => field.trim().length >= 5).length,
      total: 2,
    };
  })();

  const selectionHint = locked
    ? 'Jawaban benar. Lanjut ke tahap berikutnya.'
    : stepIndex === 0
      ? 'Amati model area, ekspresi simbolik, dan makna verbal.'
      : stepIndex === 1
        ? matchedValues.size === 3
          ? 'Semua representasi sudah terhubung.'
          : `Pilih tiga kartu yang cocok untuk memasangkan ${matchedValues.size + 1} dari 3 situasi.`
        : stepIndex === 2
          ? 'Tempatkan 3/4 pada kuantitas yang diukur dan 1/4 pada ukuran satu unit.'
          : 'Pilih semua kartu yang setara dengan ekspresi pembagian.';

  const renderStage = () => {
    if (stepIndex === 0) {
      return (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-sky-200 bg-sky-50/70 p-4 sm:grid-cols-3 sm:p-5">
          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-white p-4 text-center shadow-xs">
            <span className="rounded-lg bg-sky-100 px-2.5 py-0.5 text-[11px] font-extrabold text-sky-800 uppercase">
              Model Area
            </span>
            <FractionStripSvg parts={4} filled={3} />
            <p className="text-xs font-semibold text-slate-600">
              3 bagian dari 4 bagian masing-masing berukuran 1/4
            </p>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-white p-4 text-center shadow-xs">
            <span className="rounded-lg bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-800 uppercase">
              Ekspresi Simbolik
            </span>
            <p className="font-display text-2xl font-extrabold text-slate-900">3/4 ÷ 1/4 = 3</p>
            <p className="text-xs font-semibold text-slate-600">
              Kuantitas dibagi ukuran satu unit
            </p>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white p-4 text-center shadow-xs">
            <span className="rounded-lg bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800 uppercase">
              Makna Verbal
            </span>
            <p className="text-sm font-bold text-slate-900">
              “Ada 3 unit berukuran 1/4 di dalam 3/4”
            </p>
            <p className="text-xs font-semibold text-slate-600">
              Pembagian berarti mengukur banyak unit
            </p>
          </div>
        </div>
      );
    }

    if (stepIndex === 1) {
      return (
        <div className="flex flex-col gap-3 rounded-2xl border border-sky-200 bg-sky-50/60 p-3.5 sm:p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {/* Column 1: Model */}
            <div className="flex flex-col gap-2">
              <p className="text-center text-xs font-extrabold tracking-wider text-sky-800 uppercase">
                1. Model Area
              </p>
              {MODEL_CARDS.map((card) => {
                const isMatched = matchedValues.has(card.value);
                const isPicked = matchSelections.model === card.value;
                return (
                  <button
                    key={card.value}
                    type="button"
                    disabled={locked || isMatched}
                    onClick={() => {
                      play('click');
                      setMatchSelections((prev) => ({ ...prev, model: card.value }));
                      setFeedback(null);
                    }}
                    aria-label={card.label}
                    className={`flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 p-2.5 transition-all ${
                      isMatched
                        ? 'border-emerald-400 bg-emerald-50 opacity-85'
                        : isPicked
                          ? 'border-sky-600 bg-sky-50 ring-2 ring-sky-200'
                          : 'border-slate-200 bg-white hover:border-sky-300'
                    }`}
                  >
                    <FractionStripSvg
                      parts={4}
                      filled={card.filled}
                      accent={isMatched ? '#10b981' : '#0284c7'}
                    />
                    <span className="text-xs font-bold text-slate-700">{card.value}</span>
                  </button>
                );
              })}
            </div>

            {/* Column 2: Expression */}
            <div className="flex flex-col gap-2">
              <p className="text-center text-xs font-extrabold tracking-wider text-amber-800 uppercase">
                2. Ekspresi
              </p>
              {EXPRESSION_CARDS.map((card) => {
                const isMatched = matchedValues.has(card.value);
                const isPicked = matchSelections.expression === card.value;
                return (
                  <button
                    key={card.value}
                    type="button"
                    disabled={locked || isMatched}
                    onClick={() => {
                      play('click');
                      setMatchSelections((prev) => ({ ...prev, expression: card.value }));
                      setFeedback(null);
                    }}
                    aria-label={card.label}
                    className={`flex min-h-[68px] items-center justify-center rounded-2xl border-2 px-3 py-2 font-display text-base font-extrabold transition-all ${
                      isMatched
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-900 opacity-85'
                        : isPicked
                          ? 'border-amber-500 bg-amber-50 text-amber-950 ring-2 ring-amber-200'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                    }`}
                  >
                    {card.expr}
                  </button>
                );
              })}
            </div>

            {/* Column 3: Verbal */}
            <div className="flex flex-col gap-2">
              <p className="text-center text-xs font-extrabold tracking-wider text-violet-800 uppercase">
                3. Makna Verbal
              </p>
              {VERBAL_CARDS.map((card) => {
                const isMatched = matchedValues.has(card.value);
                const isPicked = matchSelections.verbal === card.value;
                return (
                  <button
                    key={card.value}
                    type="button"
                    disabled={locked || isMatched}
                    onClick={() => {
                      play('click');
                      setMatchSelections((prev) => ({ ...prev, verbal: card.value }));
                      setFeedback(null);
                    }}
                    aria-label={card.label}
                    className={`flex min-h-[68px] items-center justify-center rounded-2xl border-2 px-3 py-2 text-center text-xs font-bold leading-snug transition-all ${
                      isMatched
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-900 opacity-85'
                        : isPicked
                          ? 'border-violet-600 bg-violet-50 text-violet-950 ring-2 ring-violet-200'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-violet-300'
                    }`}
                  >
                    {card.text}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    if (stepIndex === 2) {
      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-sky-200 bg-sky-50/70 p-4 sm:p-6">
          <div className="rounded-2xl border border-sky-200 bg-white p-4 text-center shadow-xs">
            <p className="text-xs font-bold text-slate-500 uppercase">Ekspresi Pembagian</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-slate-900">
              3/4 ÷ 1/4 = 3
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              ref={dividendRef}
              type="button"
              disabled={locked}
              onClick={() => placeRoleTap('dividend')}
              aria-label="Area kuantitas yang diukur, pembilang 3/4"
              className={`flex min-h-[100px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 p-4 text-center transition-all ${
                locked
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                  : dragInfo?.hoverTarget === 'dividend' || activeRoleCard
                    ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-200'
                    : rolePlacements.dividend
                      ? 'border-sky-500 bg-white text-slate-900'
                      : 'border-dashed border-slate-300 bg-white text-slate-500'
              }`}
            >
              <span className="text-xs font-extrabold tracking-wider text-sky-800 uppercase">
                Kuantitas yang Diukur
              </span>
              <span className="font-display text-2xl font-extrabold text-slate-900">
                {rolePlacements.dividend || '?'}
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                Seret atau ketuk untuk mengisi
              </span>
            </button>

            <button
              ref={divisorRef}
              type="button"
              disabled={locked}
              onClick={() => placeRoleTap('divisor')}
              aria-label="Area ukuran satu unit, pembagi 1/4"
              className={`flex min-h-[100px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 p-4 text-center transition-all ${
                locked
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                  : dragInfo?.hoverTarget === 'divisor' || activeRoleCard
                    ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-200'
                    : rolePlacements.divisor
                      ? 'border-amber-500 bg-white text-slate-900'
                      : 'border-dashed border-slate-300 bg-white text-slate-500'
              }`}
            >
              <span className="text-xs font-extrabold tracking-wider text-amber-800 uppercase">
                Ukuran Satu Unit
              </span>
              <span className="font-display text-2xl font-extrabold text-slate-900">
                {rolePlacements.divisor || '?'}
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                Seret atau ketuk untuk mengisi
              </span>
            </button>
          </div>

          <div className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3.5">
            <span className="text-xs font-semibold text-slate-600">
              Seret kartu ke kotak peran, atau ketuk kartu lalu ketuk kotaknya:
            </span>
            <div className="flex flex-wrap justify-center gap-3">
              {(['3/4', '1/4'] as const).map((val) => {
                const isArmed = activeRoleCard === val;
                return (
                  <button
                    key={val}
                    type="button"
                    disabled={locked}
                    onPointerDown={(e) => handlePointerDownRole(e, val)}
                    onPointerMove={handlePointerMoveRole}
                    onPointerUp={(e) => handlePointerUpRole(e, val)}
                    onPointerCancel={handlePointerCancelRole}
                    aria-label={`Kartu pecahan ${val}`}
                    style={{ touchAction: 'none' }}
                    className={`inline-flex min-h-[50px] min-w-[110px] cursor-grab items-center justify-center gap-2 rounded-2xl border-2 px-4 font-display text-lg font-extrabold transition-all select-none active:cursor-grabbing ${
                      isArmed
                        ? 'border-sky-600 bg-sky-50 text-sky-900 ring-4 ring-sky-200'
                        : 'border-amber-300 bg-amber-50 text-amber-950 shadow-xs hover:border-amber-400'
                    }`}
                  >
                    <GripHorizontal className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    <span>{val}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    if (stepIndex === 3) {
      return (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-sky-200 bg-sky-50/70 p-4 sm:grid-cols-2 sm:p-5">
          {S09_FORMS.map((item) => {
            const isPicked = selectedForms.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                disabled={locked}
                aria-pressed={isPicked}
                aria-label={item.label}
                onClick={() => {
                  if (locked) return;
                  play('click');
                  const next = new Set(selectedForms);
                  if (next.has(item.id)) next.delete(item.id);
                  else next.add(item.id);
                  setSelectedForms(next);
                  setFeedback(null);
                }}
                className={`flex flex-col justify-between gap-2.5 rounded-2xl border-2 p-4 text-left transition-all ${
                  locked
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                    : isPicked
                      ? 'border-sky-600 bg-white text-slate-900 ring-2 ring-sky-200 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-extrabold text-slate-700 uppercase">
                    {item.kind}
                  </span>
                  {(isPicked || locked) && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  )}
                </div>

                {item.id === '1' && <FractionStripSvg parts={8} filled={6} />}
                {item.id === '2' && <NumberLineJumpSvg />}

                <p className="font-display text-sm font-extrabold text-slate-900 sm:text-base">
                  {item.headline}
                </p>
              </button>
            );
          })}
        </div>
      );
    }

    // S10 visual summary
    return (
      <div className="flex flex-col gap-3 rounded-2xl border border-sky-200 bg-sky-50/70 p-4 sm:p-6">
        <p className="text-xs font-extrabold tracking-wider text-sky-800 uppercase">
          Jembatan Representasi Pembagian Pecahan
        </p>
        <div className="rounded-2xl border border-sky-200 bg-white p-4">
          <p className="font-display text-base font-extrabold text-slate-900">
            Kuantitas ÷ Ukuran Satu Unit = Banyak Unit
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Model area, garis bilangan, kalimat verbal, dan ekspresi simbolik saling menjelaskan situasi pengukuran yang sama.
          </p>
        </div>
      </div>
    );
  };

  const renderPanelExtras = () => {
    if (stepIndex === 4) {
      const prompts = [
        'Apa peran bilangan pertama dalam pembagian pecahan?',
        'Bagaimana model gambar membantumu memahami ekspresi pembagian?',
      ];
      return (
        <div className="flex flex-col gap-3">
          {prompts.map((promptText, idx) => (
            <label
              key={promptText}
              className="flex flex-col gap-1 text-xs font-bold text-slate-700"
            >
              <span>{promptText}</span>
              <textarea
                rows={2}
                maxLength={500}
                disabled={locked}
                value={reflections[idx]}
                onChange={(e) => {
                  const next = [...reflections];
                  next[idx] = e.target.value;
                  setReflections(next);
                  setFeedback(null);
                }}
                placeholder="Tulis jawabanmu..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </label>
          ))}
        </div>
      );
    }

    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-3.5">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
          <span>Kemajuan</span>
          <span className="tabular-nums text-sky-700">
            {progress.count} / {progress.total}
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-sky-500 transition-all duration-300"
            style={{ width: `${Math.min(100, (progress.count / progress.total) * 100)}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-600">{selectionHint}</p>
      </div>
    );
  };

  return (
    <>
      <MissionShell
        missionBadge="EPISODE 2 • MISI 2"
        missionTitle="The Bridge of Units"
        missionSubtitle="Hubungkan model, ekspresi, dan makna verbal untuk memahami pembagian pecahan."
        stageLabel="THE BRIDGE OF UNITS"
        stageTip={locked ? 'Jawaban benar' : step.description}
        stageFooter="🌉 Satu situasi, beberapa representasi yang saling terhubung."
        sceneLabel={`${step.id} · ${step.label}`}
        progressLabel={`${stepIndex + 1} dari ${STEPS.length}`}
        progressPercent={((stepIndex + 1) / STEPS.length) * 100}
        sceneIcon={step.icon}
        kicker={step.kicker}
        title={step.title}
        description={step.description}
        feedback={feedback}
        actionLabel={
          finished
            ? 'Kembali ke peta episode'
            : locked
              ? stepIndex === STEPS.length - 1
                ? 'Kembali ke peta episode'
                : 'Lanjutkan misi'
              : stepIndex === 0
                ? 'Saya sudah mengamati'
                : stepIndex === 4
                  ? 'Selesaikan refleksi'
                  : 'Periksa pilihan'
        }
        onAction={handleAction}
        onRestart={handleRestart}
        onBackToMap={onBackToMap}
        showBackToMapButton={finished || (locked && stepIndex === STEPS.length - 1)}
        tinyNote={
          locked
            ? 'Lanjutkan petualangan untuk membuka tahap berikutnya.'
            : 'Kamu bisa mengubah pilihan sebelum memeriksa jawaban.'
        }
        stageContent={renderStage()}
        panelExtras={renderPanelExtras()}
      />

      {dragInfo && dragInfo.moved && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-2xl border-2 border-sky-600 bg-sky-50 px-5 py-2.5 font-display text-lg font-extrabold text-sky-900 shadow-xl"
          style={{ left: dragInfo.x, top: dragInfo.y }}
        >
          {dragInfo.value}
        </div>
      )}
    </>
  );
}
