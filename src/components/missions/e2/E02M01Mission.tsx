import React, { useRef, useState } from 'react';
import { Check, GripHorizontal } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';

interface E02M01MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
}

const STEPS = [
  {
    id: 'S01',
    label: 'DISCOVERING THE QUANTITY',
    kicker: 'MISI 1 · DISCOVERING THE QUANTITY',
    icon: '🔎',
    title: 'Menemukan panjang sungai',
    description: 'Pilih tiga bagian berwarna pada jalur sungai, lalu periksa pilihanmu.',
    caption: 'S01 · Mengamati panjang sungai',
    total: 3,
  },
  {
    id: 'S02',
    label: 'CHOOSING A MEASURING UNIT',
    kicker: 'MISI 1 · CHOOSING A MEASURING UNIT',
    icon: '📏',
    title: 'Memilih satuan ukur',
    description:
      'Gunakan potongan 1/4 sebagai satuan ukur. Seret kartu ke petak kosong, atau ketuk kartu lalu petaknya.',
    caption: 'S02 · Memilih satuan ukur 1/4',
    total: 1,
  },
  {
    id: 'S03',
    label: 'HOW MANY UNITS FIT?',
    kicker: 'MISI 1 · HOW MANY UNITS FIT?',
    icon: '🧩',
    title: 'Menghitung banyak satuan',
    description: 'Berapa banyak unit 1/4 yang muat di dalam 3/4? Pilih jawaban yang tepat.',
    caption: 'S03 · Menghitung unit 1/4 dalam 3/4',
    total: 1,
  },
  {
    id: 'S04',
    label: 'WHEN DIVISION BECOMES LARGER',
    kicker: 'MISI 1 · WHEN DIVISION BECOMES LARGER',
    icon: '✨',
    title: 'Membagi dengan satuan pecahan',
    description: 'Hitung potongan 1/4 pada dua unit. Pilih setiap potongan, lalu periksa hasilnya.',
    caption: 'S04 · Membagi 2 unit dengan 1/4',
    total: 8,
  },
  {
    id: 'S05',
    label: 'MISSION 1 REFLECTION',
    kicker: 'MISI 1 · REFLEKSI',
    icon: '🌟',
    title: 'Refleksi Misi 1',
    description: 'Jawab pertanyaan refleksi berdasarkan pengalamanmu mengukur dengan pecahan.',
    caption: 'S05 · Refleksi Misi 1',
    total: 3,
  },
] as const;

const S03_CHOICES = [
  { code: 'A', text: '3 unit 1/4', correct: true },
  { code: 'B', text: '4 unit 1/4', correct: false },
  { code: 'C', text: '2 unit 1/4', correct: false },
  { code: 'D', text: '1 unit 1/4', correct: false },
] as const;

export function E02M01Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
}: E02M01MissionProps) {
  const { play } = useGameAudio();

  const [stepIndex, setStepIndex] = useState(0);
  const [selectedSegments, setSelectedSegments] = useState<Set<number>>(() => new Set());
  const [unitPlaced, setUnitPlaced] = useState(false);
  const [sourceArmed, setSourceArmed] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [selectedQuarters, setSelectedQuarters] = useState<Set<number>>(() => new Set());
  const [reflections, setReflections] = useState(['', '', '']);
  const [locked, setLocked] = useState(false);
  const [finished, setFinished] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // Pointer Events drag state for S02
  const dropZoneRef = useRef<HTMLButtonElement>(null);
  const [dragState, setDragState] = useState<{
    x: number;
    y: number;
    startX: number;
    startY: number;
    overDrop: boolean;
    moved: boolean;
  } | null>(null);

  const step = STEPS[stepIndex];

  const isOverDrop = (clientX: number, clientY: number): boolean => {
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

  const handlePointerDownCard = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (locked || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    play('dragStart');
    setDragState({
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      overDrop: isOverDrop(e.clientX, e.clientY),
      moved: false,
    });
  };

  const handlePointerMoveCard = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState) return;
    const over = isOverDrop(e.clientX, e.clientY);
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
            moved:
              prev.moved || Math.hypot(e.clientX - prev.startX, e.clientY - prev.startY) > 5,
          }
        : null,
    );
  };

  const handlePointerUpCard = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState) return;
    const droppedInside = isOverDrop(e.clientX, e.clientY);
    const wasMoved = dragState.moved;
    setDragState(null);

    if (droppedInside) {
      play('snap');
      setUnitPlaced(true);
      setSourceArmed(false);
      setFeedback(null);
    } else if (wasMoved) {
      play('cancel');
    } else {
      play('click');
      setSourceArmed((prev) => !prev);
      setFeedback(null);
    }
  };

  const handlePointerCancelCard = () => {
    if (dragState) {
      play('cancel');
      setDragState(null);
    }
  };

  const toggleSegment = (idx: number) => {
    if (locked) return;
    play('click');
    const next = new Set(selectedSegments);
    if (next.has(idx)) next.delete(idx);
    else next.add(idx);
    setSelectedSegments(next);
    setFeedback(null);
  };

  const toggleQuarter = (idx: number) => {
    if (locked) return;
    play('click');
    const next = new Set(selectedQuarters);
    if (next.has(idx)) next.delete(idx);
    else next.add(idx);
    setSelectedQuarters(next);
    setFeedback(null);
  };

  const placeUnit = () => {
    if (locked) return;
    if (!sourceArmed) {
      play('click');
      setSourceArmed(true);
      setFeedback(null);
      return;
    }
    play('snap');
    setUnitPlaced(true);
    setSourceArmed(false);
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
        `Menemukan panjang sungai 3/4, mengukur dengan satuan 1/4 (3/4 ÷ 1/4 = 3 dan 2 ÷ 1/4 = 8), dan menuliskan refleksi pengukuran pecahan.`,
        [
          'Memahami pembagian pecahan sebagai pengukuran',
          'Menjelaskan mengapa hasil pembagian oleh pecahan kurang dari 1 bisa lebih besar',
        ],
      );
    }
  };

  const recordWrong = (message: string, selectedLabels: string[], fields: Array<{ label: string; value: string }> = []) => {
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
      setSelectedSegments(new Set());
      setUnitPlaced(false);
      setSourceArmed(false);
      setSelectedAnswer('');
      setSelectedQuarters(new Set());
      setLocked(false);
      setFeedback(null);
      return;
    }

    if (stepIndex === 0) {
      if (selectedSegments.size === 3 && [0, 1, 2].every((idx) => selectedSegments.has(idx))) {
        completeStep('Benar! Tiga dari empat bagian sungai menunjukkan panjang 3/4 unit.');
      } else {
        recordWrong(
          'Amati empat bagian yang sama besar. Bagian mana saja yang terisi air?',
          Array.from(selectedSegments).map((i) => `Bagian ${i + 1}`),
        );
      }
      return;
    }

    if (stepIndex === 1) {
      if (unitPlaced) {
        completeStep('Tepat! Potongan 1/4 menjadi satuan ukur untuk sungai.');
      } else {
        recordWrong(
          'Gunakan satu potongan 1/4 untuk mengisi satu petak panjang sungai.',
          unitPlaced ? ['1/4 ditempatkan'] : ['Belum ditempatkan'],
        );
      }
      return;
    }

    if (stepIndex === 2) {
      if (selectedAnswer === 'A') {
        completeStep('Benar! Ada 3 unit 1/4 di dalam 3/4.');
      } else {
        recordWrong(
          selectedAnswer
            ? 'Hitung berapa potongan 1/4 yang sudah ditandai pada jalur.'
            : 'Pilih salah satu jawaban, lalu hitung potongan 1/4 pada gambar.',
          selectedAnswer ? [`Pilihan ${selectedAnswer}`] : [],
        );
      }
      return;
    }

    if (stepIndex === 3) {
      if (selectedQuarters.size === 8) {
        completeStep('Tepat! Dua unit memuat delapan potongan 1/4.');
      } else {
        recordWrong(
          `Hitung setiap potongan 1/4 pada kedua baris. Periksa lagi pilihanmu (${selectedQuarters.size} dari 8).`,
          [`${selectedQuarters.size} dari 8 potongan`],
        );
      }
      return;
    }

    const hasAllReflections = reflections.every((text) => text.trim().length >= 3);
    if (hasAllReflections) {
      completeStep('Refleksimu tersimpan. Kamu berhasil mengukur dengan pecahan!');
    } else {
      recordWrong(
        'Isi ketiga jawaban refleksi dengan satu kalimat singkat.',
        [],
        [
          { label: 'Pembagian sebagai mengukur', value: reflections[0].trim() || '-' },
          { label: 'Mengapa hasil bisa lebih besar', value: reflections[1].trim() || '-' },
          { label: 'Hal penting hari ini', value: reflections[2].trim() || '-' },
        ],
      );
    }
  };

  const handleRestart = () => {
    setStepIndex(0);
    setSelectedSegments(new Set());
    setUnitPlaced(false);
    setSourceArmed(false);
    setSelectedAnswer('');
    setSelectedQuarters(new Set());
    setReflections(['', '', '']);
    setLocked(false);
    setFinished(false);
    setWrongCount(0);
    setFeedback(null);
  };

  const choiceCount =
    stepIndex === 0
      ? selectedSegments.size
      : stepIndex === 1
        ? Number(unitPlaced)
        : stepIndex === 2
          ? Number(Boolean(selectedAnswer))
          : selectedQuarters.size;

  const selectionHint = locked
    ? 'Jawaban benar. Lanjut ke tahap berikutnya.'
    : stepIndex === 0
      ? 'Pilih tiga bagian sungai yang terisi air.'
      : stepIndex === 1
        ? unitPlaced
          ? 'Satuan 1/4 sudah ditempatkan.'
          : 'Pilih kartu 1/4, lalu letakkan di petak kosong.'
        : stepIndex === 2
          ? selectedAnswer
            ? 'Pilihanmu siap diperiksa.'
            : 'Tandai jawaban yang menurutmu tepat.'
          : `${choiceCount} dari 8 potongan 1/4 dipilih.`;

  const renderStage = () => {
    if (stepIndex === 0) {
      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-sky-200 bg-gradient-to-b from-sky-50 via-cyan-50/70 to-emerald-50/70 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold tracking-wider text-sky-800 uppercase">
              Aliran Sungai Ukur (1 Unit Penuh = 4 Bagian)
            </span>
            <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-600 shadow-xs">
              Ketuk bagian berair
            </span>
          </div>

          <div className="rounded-2xl border-2 border-sky-200 bg-white/90 p-3 shadow-xs sm:p-4">
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {[0, 1, 2, 3].map((idx) => {
                const isWater = idx < 3;
                const picked = selectedSegments.has(idx);
                const isCorrectHighlight = locked && isWater;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={locked}
                    onClick={() => toggleSegment(idx)}
                    aria-pressed={picked}
                    aria-label={`Bagian sungai ${idx + 1}`}
                    className={`relative flex min-h-[108px] flex-col items-center justify-between rounded-2xl border-2 p-2.5 transition-all select-none sm:min-h-[130px] ${
                      isCorrectHighlight
                        ? 'border-emerald-500 bg-gradient-to-b from-emerald-400 to-teal-500 text-white shadow-md'
                        : picked
                          ? 'border-amber-500 bg-gradient-to-b from-sky-400 to-cyan-500 text-white ring-4 ring-amber-200'
                          : isWater
                            ? 'border-sky-300 bg-gradient-to-b from-sky-200 to-cyan-300 text-sky-950 hover:border-sky-500'
                            : 'border-dashed border-amber-300 bg-amber-50/70 text-amber-800 hover:border-amber-400'
                    }`}
                  >
                    <span className="text-[11px] font-bold opacity-85">Bagian {idx + 1}</span>
                    <span className="text-2xl sm:text-3xl" aria-hidden="true">
                      {isWater ? '🌊' : '🏜️'}
                    </span>
                    <span className="rounded-md bg-white/85 px-2 py-0.5 text-[11px] font-extrabold text-slate-800">
                      {isWater ? 'Terisi air' : 'Kosong'}
                    </span>
                    {picked && (
                      <span className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-white shadow-sm">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>0</span>
              <span>1/4</span>
              <span>2/4</span>
              <span className="font-extrabold text-sky-700">3/4</span>
              <span>1 unit</span>
            </div>
          </div>
        </div>
      );
    }

    if (stepIndex === 1) {
      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-sky-200 bg-gradient-to-b from-sky-50 to-amber-50/50 p-4 sm:p-6">
          <div className="rounded-2xl border border-sky-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-extrabold tracking-wider text-sky-700 uppercase">
              Jalur Sungai (Panjang = 3/4)
            </p>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {[0, 1, 2, 3].map((idx) => {
                if (idx === 0) {
                  return (
                    <button
                      key="drop-slot"
                      ref={dropZoneRef}
                      type="button"
                      disabled={locked}
                      onClick={placeUnit}
                      aria-label="Petak kosong untuk menempatkan satuan 1/4"
                      className={`flex min-h-[84px] flex-col items-center justify-center rounded-xl border-2 p-2 text-center transition-all ${
                        unitPlaced
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900 shadow-sm'
                          : dragState?.overDrop || sourceArmed
                            ? 'border-sky-500 bg-sky-50 text-sky-800 ring-4 ring-sky-200'
                            : 'border-dashed border-amber-400 bg-amber-50/70 text-amber-800 hover:bg-amber-100/60'
                      }`}
                    >
                      <span className="font-display text-lg font-extrabold">
                        {unitPlaced ? '1/4' : '?'}
                      </span>
                      <span className="text-[11px] font-semibold">
                        {unitPlaced ? 'Satuan ukur' : 'Letakkan di sini'}
                      </span>
                    </button>
                  );
                }
                const filled = idx < 3;
                return (
                  <div
                    key={idx}
                    className={`flex min-h-[84px] items-center justify-center rounded-xl border text-xs font-bold ${
                      filled
                        ? 'border-sky-300 bg-sky-200/80 text-sky-900'
                        : 'border-dashed border-slate-300 bg-slate-50 text-slate-400'
                    }`}
                  >
                    {filled ? 'Air sungai' : 'Kosong'}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Draggable / Tappable Measuring Card */}
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white/95 p-4">
            <p className="text-xs font-semibold text-slate-600">
              Kartu Satuan Ukur (seret atau ketuk lalu ketuk petak kosong):
            </p>
            <button
              type="button"
              disabled={locked}
              onPointerDown={handlePointerDownCard}
              onPointerMove={handlePointerMoveCard}
              onPointerUp={handlePointerUpCard}
              onPointerCancel={handlePointerCancelCard}
              aria-label="Kartu satuan 1/4; ketuk lalu letakkan di petak kosong"
              style={{ touchAction: 'none' }}
              className={`inline-flex min-h-[54px] min-w-[140px] cursor-grab items-center justify-center gap-2 rounded-2xl border-2 px-5 text-base font-extrabold transition-all select-none active:cursor-grabbing ${
                sourceArmed
                  ? 'border-sky-500 bg-sky-50 text-sky-900 ring-4 ring-sky-200'
                  : unitPlaced
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-amber-300 bg-amber-50 text-amber-950 shadow-sm hover:border-amber-400'
              }`}
            >
              <GripHorizontal className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
              <span>1/4 unit</span>
            </button>
          </div>
        </div>
      );
    }

    if (stepIndex === 2) {
      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-sky-200 bg-sky-50/70 p-4 sm:p-6">
          <div className="rounded-2xl border border-sky-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-extrabold tracking-wider text-sky-700 uppercase">
              Mengukur 3/4 dengan satuan 1/4
            </p>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`flex min-h-[70px] flex-col items-center justify-center rounded-xl border-2 font-display font-extrabold ${
                    idx < 3
                      ? 'border-sky-400 bg-gradient-to-b from-sky-200 to-cyan-200 text-sky-950'
                      : 'border-dashed border-slate-300 bg-slate-50 text-slate-400'
                  }`}
                >
                  <span>{idx < 3 ? '1/4' : '—'}</span>
                  {idx < 3 && (
                    <span className="text-[11px] font-bold text-sky-700">Unit ke-{idx + 1}</span>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-3 text-center font-display text-base font-extrabold text-slate-900">
              3/4 ÷ 1/4 = ?
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            {S03_CHOICES.map((opt) => {
              const isPicked = selectedAnswer === opt.code;
              const isRight = locked && opt.correct;
              const isWrong = locked && isPicked && !opt.correct;
              return (
                <button
                  key={opt.code}
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    play('click');
                    setSelectedAnswer(opt.code);
                    setFeedback(null);
                  }}
                  className={`flex min-h-[58px] items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left transition-all ${
                    isRight
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                      : isWrong
                        ? 'border-rose-400 bg-rose-50 text-rose-950'
                        : isPicked
                          ? 'border-sky-500 bg-sky-50 text-sky-950 ring-2 ring-sky-200'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300'
                  }`}
                >
                  <span className="font-display text-sm font-extrabold sm:text-base">
                    {opt.code}. {opt.text}
                  </span>
                  {isRight && <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (stepIndex === 3) {
      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-sky-200 bg-gradient-to-b from-sky-50 to-emerald-50/50 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-200 bg-white px-4 py-3 shadow-xs">
            <div className="font-display text-lg font-extrabold text-slate-900">
              <span className="rounded-lg bg-amber-100 px-2.5 py-0.5 text-amber-900">
                {locked ? '2' : '?'}
              </span>{' '}
              ÷ 1/4 ={' '}
              <span className="rounded-lg bg-emerald-100 px-2.5 py-0.5 text-emerald-900">
                {locked ? '8' : '?'}
              </span>
            </div>
            <span className="text-xs font-bold text-slate-500">
              Ketuk semua potongan 1/4 pada kedua unit
            </span>
          </div>

          {[0, 1].map((row) => (
            <div key={row} className="rounded-2xl border border-sky-200 bg-white p-3 shadow-xs">
              <p className="mb-2 text-xs font-extrabold text-sky-800 uppercase">
                Unit ke-{row + 1} (1 unit penuh)
              </p>
              <div className="grid grid-cols-4 gap-2">
                {[0, 1, 2, 3].map((col) => {
                  const idx = row * 4 + col;
                  const picked = selectedQuarters.has(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={locked}
                      onClick={() => toggleQuarter(idx)}
                      aria-pressed={picked}
                      aria-label={`Potongan 1/4 nomor ${idx + 1}`}
                      className={`flex min-h-[68px] flex-col items-center justify-center rounded-xl border-2 font-display text-base font-extrabold transition-all select-none ${
                        locked
                          ? 'border-emerald-500 bg-emerald-100 text-emerald-950'
                          : picked
                            ? 'border-sky-600 bg-sky-500 text-white shadow-sm ring-2 ring-sky-200'
                            : 'border-sky-200 bg-sky-50 text-sky-900 hover:border-sky-400'
                      }`}
                    >
                      <span>1/4</span>
                      <span className="text-[10px] font-bold opacity-80">#{idx + 1}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      );
    }

    // S05 visual summary
    return (
      <div className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-6">
        <p className="text-xs font-extrabold tracking-wider text-emerald-800 uppercase">
          Rangkuman Pengukuran Sungai
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200 bg-white p-4">
            <p className="font-display text-lg font-extrabold text-sky-800">3/4 ÷ 1/4 = 3</p>
            <p className="mt-1 text-xs text-slate-600">
              Di dalam panjang 3/4 unit termuat 3 potongan berukuran 1/4.
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-white p-4">
            <p className="font-display text-lg font-extrabold text-emerald-800">2 ÷ 1/4 = 8</p>
            <p className="mt-1 text-xs text-slate-600">
              Membagi 2 unit dengan pecahan 1/4 menghasilkan 8 potongan yang lebih banyak dari 2.
            </p>
          </div>
        </div>
      </div>
    );
  };

  const renderPanelExtras = () => {
    if (stepIndex === 4) {
      const prompts = [
        'Apa yang kamu pelajari tentang pembagian pecahan sebagai mengukur?',
        'Mengapa hasil pembagian kadang dapat lebih besar dari bilangan yang dibagi?',
        'Apa hal penting yang perlu kamu ingat dari kegiatan hari ini?',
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
                placeholder="Tulis jawaban singkatmu..."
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
          <span>Pengamatan</span>
          <span className="tabular-nums text-sky-700">
            {choiceCount} / {step.total}
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-sky-500 transition-all duration-300"
            style={{ width: `${Math.min(100, (choiceCount / step.total) * 100)}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-600">{selectionHint}</p>
      </div>
    );
  };

  return (
    <>
      <MissionShell
        missionBadge="EPISODE 2 • MISI 1"
        missionTitle="The River of Measures"
        missionSubtitle="Ukur panjang sungai dengan satuan pecahan dan temukan makna pembagian."
        stageLabel="SUNGAI UKUR"
        stageTip={locked ? 'Jawaban benar' : step.description}
        stageFooter="🌊 Mengukur berarti mencari berapa banyak satuan yang muat."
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
            ? 'Kembali ke peta Episode 2'
            : locked
              ? stepIndex === STEPS.length - 1
                ? 'Kembali ke peta Episode 2'
                : 'Lanjutkan'
              : stepIndex === 4
                ? 'Simpan refleksi'
                : 'Periksa pilihan'
        }
        onAction={handleAction}
        onRestart={handleRestart}
        onBackToMap={onBackToMap}
        showBackToMapButton={finished || (locked && stepIndex === STEPS.length - 1)}
        tinyNote={
          locked
            ? 'Pilih lanjutkan untuk meneruskan petualangan.'
            : 'Kamu bisa mengubah pilihan sebelum memeriksa jawaban.'
        }
        stageContent={renderStage()}
        panelExtras={renderPanelExtras()}
      />

      {dragState && dragState.moved && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-2xl border-2 border-sky-500 bg-sky-50 px-5 py-2.5 font-display text-base font-extrabold text-sky-900 shadow-xl"
          style={{ left: dragState.x, top: dragState.y }}
        >
          1/4 unit
        </div>
      )}
    </>
  );
}
