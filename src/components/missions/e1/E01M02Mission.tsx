import React, { useRef, useState } from 'react';
import { Check, Gem, GripHorizontal } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from './MissionShell';

interface E01M02MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
}

interface StepOption {
  label: string;
  imageLabel: string;
  value: string;
  correct?: boolean;
}

const STEPS = [
  {
    id: 'S06',
    label: 'MENGAMATI REPRESENTASI',
    kicker: 'MISI 2 · MENGAMATI',
    title: 'Amati tiga representasi pecahan',
    description:
      'Kenali kartu visual, simbolik, dan verbal pada mosaik.',
    prompt: 'Amati tiga representasi pada gambar.',
    type: 'observe' as const,
    options: [] as StepOption[],
    success:
      'Pengamatan selesai. Lanjutkan ke tahap pencocokan.',
  },
  {
    id: 'S07',
    label: 'MENCOCOKKAN VISUAL DAN SIMBOL',
    kicker: 'MISI 2 · MENCOCOKKAN',
    title: 'Temukan simbol yang cocok',
    description:
      'Cocokkan mosaik setengah bagian dengan simbol pecahan yang sesuai.',
    prompt: 'Seret atau ketuk kartu ke kotak tujuan.',
    type: 'drag-drop' as const,
    options: [
      { label: '1/2', imageLabel: '1/2', value: '1/2', correct: true },
      { label: '2/3', imageLabel: '2/3', value: '2/3' },
      { label: '1/3', imageLabel: '1/3', value: '1/3' },
    ],
    success: 'Benar! Bagian ungu pada mosaik menunjukkan 1/2.',
  },
  {
    id: 'S08',
    label: 'MENJELASKAN KECOCOKAN',
    kicker: 'MISI 2 · HUBUNGAN',
    title: 'Mengapa model ini cocok?',
    description: 'Hubungkan irisan pada mosaik dengan 1/2 × 2/3.',
    prompt: 'Pilih penjelasan yang paling sesuai.',
    type: 'single' as const,
    options: [
      {
        label: 'Irisannya 2 dari 6 bagian, jadi 2/6 = 1/3.',
        imageLabel: '2/6 = 1/3',
        value: 'overlap',
        correct: true,
      },
      {
        label: 'Semua 6 bagian terpilih, jadi nilainya 6/6.',
        imageLabel: '6/6',
        value: 'whole',
      },
      {
        label: 'Hanya menghitung 2 bagian tanpa melihat keseluruhan.',
        imageLabel: '2 bagian',
        value: 'count',
      },
    ],
    success: 'Tepat. Irisan adalah 2 dari 6 bagian sama besar (1/3).',
  },
  {
    id: 'S09',
    label: 'TANTANGAN REPRESENTASI',
    kicker: 'MISI 2 · REPRESENTASI SETARA',
    title: 'Pilih semua bentuk yang setara',
    description: 'Pilih dua bentuk yang sama nilainya dengan hasil perkalian.',
    prompt: 'Pilih dua kartu.',
    type: 'multiple' as const,
    options: [
      {
        label: 'Model area 2 dari 6 bagian (2/6)',
        imageLabel: 'Model area (2/6)',
        value: '2/6',
        correct: true,
      },
      { label: 'Pecahan 1/3', imageLabel: '1/3', value: '1/3', correct: true },
      { label: 'Pecahan 2/3', imageLabel: '2/3', value: '2/3' },
      { label: 'Pecahan 1/2', imageLabel: '1/2', value: '1/2' },
    ],
    success: 'Tepat! Model 2/6 dan simbol 1/3 setara nilainya.',
  },
  {
    id: 'S10',
    label: 'REFLEKSI MISI 2',
    kicker: 'MISI 2 · REFLEKSI',
    title: 'Strategi apa yang membantumu?',
    description:
      'Tuliskan hubungan antara bagian kristal dan simbol perkaliannya.',
    prompt: 'Tuliskan refleksimu.',
    type: 'reflection' as const,
    options: [] as StepOption[],
    success: 'Refleksimu tersimpan.',
  },
];

export function E01M02Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
}: E01M02MissionProps) {
  const { play } = useGameAudio();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [pendingDrop, setPendingDrop] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [finished, setFinished] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // Pointer Events drag state for S07
  const dropZoneRef = useRef<HTMLButtonElement>(null);
  const [dragState, setDragState] = useState<{
    value: string;
    label: string;
    x: number;
    y: number;
    overDrop: boolean;
    moved: boolean;
  } | null>(null);

  const step = STEPS[sceneIndex];

  const isOverDropZone = (clientX: number, clientY: number): boolean => {
    const el = dropZoneRef.current;
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return (
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom
    );
  };

  const handlePointerDownCard = (e: React.PointerEvent<HTMLButtonElement>, option: StepOption) => {
    if (locked || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    play('dragStart');
    setDragState({
      value: option.value,
      label: option.imageLabel,
      x: e.clientX,
      y: e.clientY,
      overDrop: isOverDropZone(e.clientX, e.clientY),
      moved: false,
    });
  };

  const handlePointerMoveCard = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState) return;
    const over = isOverDropZone(e.clientX, e.clientY);
    if (over && !dragState.overDrop) {
      play('dragOver');
    }
    setDragState((prev) =>
      prev
        ? {
            ...prev,
            x: e.clientX,
            y: e.clientY,
            overDrop: over,
            moved: prev.moved || Math.hypot(e.clientX - prev.x, e.clientY - prev.y) > 4,
          }
        : null,
    );
  };

  const handlePointerUpCard = (e: React.PointerEvent<HTMLButtonElement>, option: StepOption) => {
    if (!dragState) return;
    const droppedInside = isOverDropZone(e.clientX, e.clientY);
    const wasMoved = dragState.moved;
    setDragState(null);

    if (droppedInside) {
      play('snap');
      setSelected(new Set([option.value]));
      setPendingDrop(null);
      setFeedback(null);
    } else if (wasMoved) {
      play('cancel');
    } else {
      // Tap fallback for easy mobile accessibility
      play('click');
      setPendingDrop(option.value);
      setFeedback(null);
    }
  };

  const handlePointerCancelCard = () => {
    if (dragState) {
      play('cancel');
      setDragState(null);
    }
  };

  const toggleOption = (value: string) => {
    if (locked) return;
    play('click');
    const next = new Set(selected);
    if (step.type === 'multiple') {
      if (next.has(value)) next.delete(value);
      else if (next.size < 2) next.add(value);
    } else {
      next.clear();
      next.add(value);
    }
    setSelected(next);
    setFeedback(null);
  };

  const handleAction = () => {
    if (finished) {
      onBackToMap();
      return;
    }

    if (locked) {
      if (sceneIndex === STEPS.length - 1) {
        setFinished(true);
        play('complete');
        const score = Math.max(70, 100 - wrongCount * 5);
        onComplete(
          score,
          `Menghubungkan mosaik kristal visual, simbol 1/2 × 2/3 = 2/6 = 1/3, dan refleksi: "${reflectionText.trim()}"`,
          ['Menghubungkan representasi visual dan simbolik', 'Mengenali bentuk setara 2/6 dan 1/3'],
        );
      } else {
        play('whoosh');
        setSceneIndex((prev) => prev + 1);
      }
      setSelected(new Set());
      setPendingDrop(null);
      setLocked(false);
      setFeedback(null);
      return;
    }

    if (step.type === 'observe') {
      setLocked(true);
      play('correct');
      setFeedback({ message: step.success, isSuccess: true });
      return;
    }

    if (step.type === 'reflection') {
      if (reflectionText.trim().length < 5) {
        play('hint');
        return;
      }
      setLocked(true);
      play('correct');
      setFeedback({ message: step.success, isSuccess: true });
      return;
    }

    const correctValues = step.options.filter((o) => o.correct).map((o) => o.value);
    const isCorrect =
      selected.size === correctValues.length && correctValues.every((v) => selected.has(v));

    if (isCorrect) {
      setLocked(true);
      play('correct');
      setFeedback({ message: step.success, isSuccess: true });
    } else {
      const msg =
        step.type === 'multiple'
          ? 'Belum tepat. Pilih tepat dua representasi yang setara dengan hasil perkalian.'
          : 'Belum tepat. Coba amati kembali warna, jumlah bagian, dan bentuk pecahannya.';
      play('wrong');
      setFeedback({ message: msg, isSuccess: false });
      setWrongCount((c) => c + 1);
      onRecordWrong({
        step: `${step.id} · ${step.label}`,
        prompt: step.title,
        outcome: 'salah',
        feedback: msg,
        answer: { selected: [...selected], fields: [] },
      });
    }
  };

  const handleRestart = () => {
    setSceneIndex(0);
    setSelected(new Set());
    setPendingDrop(null);
    setLocked(false);
    setFinished(false);
    setReflectionText('');
    setWrongCount(0);
    setFeedback(null);
  };

  const renderStage = () => {
    if (finished) {
      return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-sky-50 to-amber-50 p-5 text-center">
          <Gem className="h-9 w-9 text-violet-600" aria-hidden="true" />
          <h4 className="font-display mt-2 text-lg font-extrabold text-slate-900">
            Mosaik Kristal Tersusun Sempurna!
          </h4>
          <p className="mt-1 text-xs text-slate-700 sm:text-sm">
            1/2 × 2/3 = 2/6 = 1/3 dalam bentuk visual, simbolik, dan verbal.
          </p>
        </div>
      );
    }

    if (step.id === 'S06') {
      return (
        <div className="grid grid-cols-3 gap-2">
          {/* Visual Card */}
          <div className={`rounded-2xl border-2 p-4 text-center transition-all ${locked ? 'border-emerald-400 bg-emerald-50/70' : 'border-violet-200 bg-violet-50/60'}`}>
            <p className="text-xs font-extrabold text-violet-800 uppercase">Representasi Visual</p>
            <div className="mx-auto mt-3 grid w-28 grid-cols-3 gap-1.5 rounded-xl bg-slate-900/10 p-2">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className={`h-8 rounded-lg border ${
                    i === 0 || i === 1
                      ? 'border-violet-600 bg-violet-500 shadow-xs'
                      : i === 2
                        ? 'border-sky-300 bg-sky-200'
                        : 'border-slate-300 bg-white'
                  }`}
                />
              ))}
            </div>
            <p className="mt-2 text-xs font-semibold text-slate-700">2 irisan dari 6 kristal</p>
          </div>

          {/* Symbolic Card */}
          <div className={`flex flex-col justify-center rounded-2xl border-2 p-4 text-center transition-all ${locked ? 'border-emerald-400 bg-emerald-50/70' : 'border-sky-200 bg-sky-50/60'}`}>
            <p className="text-xs font-extrabold text-sky-800 uppercase">Representasi Simbolik</p>
            <p className="tabular-nums font-display mt-3 text-2xl font-extrabold text-slate-900">
              1/2 × 2/3
            </p>
            <p className="tabular-nums font-display mt-1 text-lg font-bold text-violet-700">
              = 2/6 = 1/3
            </p>
          </div>

          {/* Verbal Card */}
          <div className={`flex flex-col justify-center rounded-2xl border-2 p-4 text-center transition-all ${locked ? 'border-emerald-400 bg-emerald-50/70' : 'border-amber-200 bg-amber-50/60'}`}>
            <p className="text-xs font-extrabold text-amber-800 uppercase">Representasi Verbal</p>
            <p className="mt-3 text-sm font-bold leading-snug text-slate-800">
              “Setengah bagian dari dua pertiga mosaik kristal.”
            </p>
          </div>
        </div>
      );
    }

    if (step.id === 'S07') {
      const placedValue = [...selected][0];
      return (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-violet-200 bg-gradient-to-b from-violet-50/80 to-sky-50/60 p-3">
          <div className="grid grid-cols-2 items-center gap-3">
            {/* Mosaic Visual showing 1/2 */}
            <div className="flex flex-col items-center rounded-xl border border-violet-200 bg-white p-2.5">
              <p className="text-[11px] font-bold text-slate-500">Mosaik Kristal</p>
              <div className="mt-1.5 grid w-28 grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1.5">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className={`h-6 rounded border-2 ${
                      i < 3
                        ? 'border-violet-600 bg-violet-500'
                        : 'border-slate-300 bg-slate-200/70'
                    }`}
                  />
                ))}
              </div>
              <p className="mt-1.5 text-[11px] font-semibold text-violet-800">
                3 dari 6 bagian ungu
              </p>
            </div>

            {/* Drop Zone */}
            <div className="flex flex-col items-center">
              <p className="mb-1 text-[11px] font-bold text-slate-600">
                {locked ? 'Simbol Tepat' : 'Letakkan Simbol'}
              </p>
              {locked && placedValue ? (
                <div className="flex h-20 w-24 flex-col items-center justify-center rounded-2xl border-2 border-emerald-500 bg-emerald-50 font-display text-2xl font-extrabold text-emerald-800 shadow-sm">
                  <span>{placedValue.split('/')[0]}</span>
                  <span className="my-0.5 h-1 w-8 rounded-full bg-emerald-700" />
                  <span>{placedValue.split('/')[1]}</span>
                </div>
              ) : (
                <button
                  ref={dropZoneRef}
                  type="button"
                  onClick={() => {
                    if (pendingDrop) {
                      play('snap');
                      setSelected(new Set([pendingDrop]));
                      setPendingDrop(null);
                      setFeedback(null);
                    } else if (selected.size > 0) {
                      play('click');
                      setPendingDrop([...selected][0]);
                      setSelected(new Set());
                      setFeedback(null);
                    }
                  }}
                  aria-label={
                    placedValue
                      ? `Kartu diletakkan: ${placedValue}. Klik untuk mengganti kartu.`
                      : 'Area lepas kartu simbol'
                  }
                  className={`flex h-20 w-32 flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition-all ${
                    dragState?.overDrop
                      ? 'scale-105 border-emerald-500 bg-emerald-50 text-emerald-800'
                      : placedValue
                        ? 'border-sky-500 bg-sky-50 text-sky-900 shadow-sm'
                        : pendingDrop
                          ? 'border-amber-500 bg-amber-50 text-amber-900 animate-pulse'
                          : 'border-slate-400 bg-white/80 text-slate-500'
                  }`}
                >
                  {placedValue ? (
                    <span className="tabular-nums font-display text-xl font-extrabold">
                      {placedValue}
                    </span>
                  ) : (
                    <span className="px-2 text-[11px] font-semibold">
                      {pendingDrop ? `Ketuk pasang ${pendingDrop}` : 'Area Tujuan'}
                    </span>
                  )}
                </button>
              )}
            </div>
          </div>

          {!locked && (
            <div className="flex items-center justify-center gap-2 border-t border-violet-200/70 pt-2">
              {step.options.map((option) => {
                const isDraggingThis = dragState?.value === option.value;
                const isArmed = pendingDrop === option.value;
                const isPlaced = placedValue === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onPointerDown={(e) => handlePointerDownCard(e, option)}
                    onPointerMove={handlePointerMoveCard}
                    onPointerUp={(e) => handlePointerUpCard(e, option)}
                    onPointerCancel={handlePointerCancelCard}
                    aria-label={option.label}
                    className={`touch-none select-none inline-flex min-h-[42px] min-w-[74px] cursor-grab items-center justify-center gap-1 rounded-xl border-2 px-3 font-display text-base font-extrabold shadow-sm transition-all active:cursor-grabbing ${
                      isDraggingThis
                        ? 'opacity-40 scale-95 border-sky-400 bg-sky-100'
                        : isArmed
                          ? 'border-amber-500 bg-amber-100 text-amber-950 ring-2 ring-amber-300'
                          : isPlaced
                            ? 'border-sky-500 bg-sky-600 text-white'
                            : 'border-violet-300 bg-white text-violet-900 hover:border-violet-500'
                    }`}
                  >
                    <GripHorizontal className="h-3.5 w-3.5 opacity-50" aria-hidden="true" />
                    <span className="tabular-nums">{option.imageLabel}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    if (step.id === 'S08') {
      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-sky-200 bg-sky-50/60 p-4">
          <div className="flex flex-col items-center gap-2">
            <p className="tabular-nums font-display text-lg font-extrabold text-slate-900">
              Model 1/2 × 2/3
            </p>
            <div className="grid w-40 grid-cols-3 gap-1.5 rounded-xl bg-white p-2 shadow-xs">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className={`h-9 rounded-lg border-2 ${
                    i === 0 || i === 1
                      ? 'border-violet-600 bg-violet-500'
                      : i === 3 || i === 4
                        ? 'border-amber-400 bg-amber-200'
                        : i === 2
                          ? 'border-sky-300 bg-sky-200'
                          : 'border-slate-200 bg-slate-100'
                  }`}
                />
              ))}
            </div>
            <p className="text-xs font-semibold text-slate-600">
              2 kristal ungu merupakan irisan dari 6 kristal keseluruhan
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {step.options.map((opt) => {
              const isPicked = selected.has(opt.value);
              const isCorrect = locked && opt.correct;
              return (
                <button
                  key={opt.value}
                  type="button"
                  disabled={locked}
                  onClick={() => toggleOption(opt.value)}
                  aria-label={opt.label}
                  aria-pressed={isPicked}
                  className={`flex min-h-[60px] flex-col items-center justify-center rounded-2xl border-2 p-3 text-center transition-all ${
                    isCorrect
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                      : isPicked
                        ? 'border-sky-500 bg-sky-100 text-sky-950 ring-2 ring-sky-200'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300'
                  }`}
                >
                  <span className="font-display text-sm font-extrabold">{opt.imageLabel}</span>
                  <span className="mt-1 text-xs leading-snug text-slate-600">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (step.id === 'S09') {
      return (
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-violet-200 bg-violet-50/50 p-4">
          {step.options.map((opt) => {
            const isPicked = selected.has(opt.value);
            const isCorrect = locked && opt.correct;
            return (
              <button
                key={opt.value}
                type="button"
                disabled={locked}
                onClick={() => toggleOption(opt.value)}
                aria-label={opt.label}
                aria-pressed={isPicked}
                className={`relative flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 text-center transition-all ${
                  isCorrect
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : isPicked
                      ? 'border-sky-500 bg-sky-100 text-sky-950 ring-2 ring-sky-200'
                      : 'border-slate-200 bg-white text-slate-900 hover:border-violet-400'
                }`}
              >
                {isPicked && (
                  <span className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-sky-600 text-white">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                )}
                {opt.value === '2/6' && (
                  <div className="grid w-20 grid-cols-3 gap-1">
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                      <span
                        key={i}
                        className={`h-4 rounded ${i < 2 ? 'bg-violet-500' : 'bg-slate-200'}`}
                      />
                    ))}
                  </div>
                )}
                <span className="tabular-nums font-display text-lg font-extrabold">
                  {opt.imageLabel}
                </span>
                <span className="text-[11px] font-medium text-slate-600">{opt.label}</span>
              </button>
            );
          })}
        </div>
      );
    }

    // S10 Reflection Journal
    return (
      <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/80 p-4 sm:p-5">
        <label
          htmlFor="m2-reflection-input"
          className="font-display block text-sm font-extrabold text-amber-950"
        >
          Buku Catatan Strategi Kristal
        </label>
        <textarea
          id="m2-reflection-input"
          rows={4}
          maxLength={280}
          disabled={locked}
          value={reflectionText}
          onChange={(e) => setReflectionText(e.target.value)}
          placeholder="Ceritakan cara kamu mencocokkan mosaik dan pecahannya…"
          className="mt-2 w-full rounded-xl border border-amber-300 bg-white p-3 text-sm text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-400/30"
        />
      </div>
    );
  };

  const selectionSummary =
    step.type === 'multiple'
      ? `${selected.size} / 2`
      : `${selected.size} / 1`;

  const actionLabel = finished
    ? 'Kembali ke peta misi'
    : locked
      ? sceneIndex === STEPS.length - 1
        ? 'Selesaikan misi'
        : 'Lanjutkan misi'
      : step.type === 'observe'
        ? 'Saya sudah mengamati'
        : step.type === 'reflection'
          ? 'Selesaikan refleksi'
          : selected.size
            ? 'Periksa pilihan'
            : 'Pilih jawaban dulu';

  const actionDisabled =
    !finished &&
    !locked &&
    ((step.type === 'reflection' && reflectionText.trim().length < 5) ||
      ((step.type === 'single' || step.type === 'multiple' || step.type === 'drag-drop') &&
        selected.size === 0));

  return (
    <>
      <MissionShell
        missionBadge="EPISODE 1 · MISI 2"
        missionTitle="Crystal Mosaic"
        stageLabel="CRYSTAL MOSAIC"
        stageTip={finished ? 'Selesai' : step.prompt}
        sceneLabel={`${step.id} · ${step.label}`}
        progressLabel={finished ? 'Selesai' : `${sceneIndex + 1} dari ${STEPS.length}`}
        progressPercent={finished ? 100 : ((sceneIndex + 1) / STEPS.length) * 100}
        kicker={finished ? 'MISI SELESAI' : step.kicker}
        title={finished ? 'Penjelajah mosaik kristal!' : step.title}
        description={
          finished
            ? 'Kamu telah menghubungkan model visual, simbol pecahan, dan penjelasannya.'
            : step.description
        }
        feedback={feedback}
        actionLabel={actionLabel}
        actionDisabled={actionDisabled}
        onAction={handleAction}
        onRestart={handleRestart}
        onBackToMap={onBackToMap}
        showBackToMapButton={finished}
        stageContent={renderStage()}
        panelExtras={
          step.type !== 'observe' && step.type !== 'reflection' && !finished ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Jawaban terpilih</span>
                <span className="tabular-nums">{selectionSummary}</span>
              </div>
            </div>
          ) : null
        }
      />

      {/* Pointer Drag Ghost */}
      {dragState && (
        <div
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-2xl border-2 border-amber-400 bg-violet-700 px-5 py-3 font-display text-2xl font-extrabold text-white shadow-xl"
          style={{ left: dragState.x, top: dragState.y }}
        >
          {dragState.label}
        </div>
      )}
    </>
  );
}
