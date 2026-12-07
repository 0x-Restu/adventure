import React, { useRef, useState } from 'react';
import { GripHorizontal, Sparkles } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import {
  DidacticalGatePanel,
  NpcDialogCard,
  StackedFrac,
  VisualBarModel,
} from './FractionVisuals';

interface E03M02MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
  onNextMission?: () => void;
}

type DoorKind = 'visual' | 'pecahan' | 'desimal';

interface ClassifyCard {
  id: string;
  door: DoorKind;
  label: string;
}

const CLASSIFY_CARDS: ClassifyCard[] = [
  { id: '1', door: 'visual', label: 'Model visual 3/4' },
  { id: '2', door: 'pecahan', label: 'Pecahan 2/5' },
  { id: '3', door: 'desimal', label: 'Desimal 0,4' },
  { id: '4', door: 'visual', label: 'Model visual 1/2' },
  { id: '5', door: 'pecahan', label: 'Pecahan 7/10' },
  { id: '6', door: 'desimal', label: 'Desimal 0,25' },
];

const SCENES = [
  {
    id: 'S06',
    tag: 'CLASSIFY',
    speaker: 'Penjaga Gerbang',
    avatar: '🏛️',
    icon: '🚪',
    title: 'Tiga pintu simbol',
    say: 'Setiap bilangan dapat ditampilkan dalam bentuk berbeda. Kelompokkan kartu ke pintu yang sesuai!',
    ins: 'Ketuk atau seret kartu ke pintu yang tepat.',
    hint: 'Seret atau ketuk kartu → pintu',
  },
  {
    id: 'S07',
    tag: 'MATCH',
    speaker: 'Sage',
    avatar: '🧙',
    icon: '🧩',
    title: 'Bangun triple yang setara',
    say: 'Lengkapi bentuk representasi yang menunjukkan nilai yang sama!',
    ins: 'Pilih semua model visual yang setara, lalu satu desimal.',
    hint: 'Pilih model & desimal',
  },
  {
    id: 'S08',
    tag: 'EXPLAIN',
    speaker: 'Sage',
    avatar: '🧙',
    icon: '💬',
    title: 'Jelaskan koneksinya',
    say: 'Jelaskan mengapa 2/5, 4/10, dan 0,4 menunjukkan nilai yang sama. Pilih alasan yang tepat!',
    ins: 'Pilih semua alasan yang benar.',
    hint: 'Pilih alasan',
  },
  {
    id: 'S09',
    tag: 'TRANSFORM',
    speaker: 'Penjaga Gerbang',
    avatar: '🏛️',
    icon: '🔄',
    title: 'Ubah bentuk representasi',
    say: 'Ubah 0,75 ke bentuk lain! Pilih semua bentuk yang bernilai sama.',
    ins: 'Pilih semua bentuk yang setara dengan 0,75.',
    hint: 'Pilih bentuk setara',
  },
  {
    id: 'S10',
    tag: 'REFLECT',
    speaker: 'Sage',
    avatar: '🧙',
    icon: '🌟',
    title: 'Refleksi misi 2',
    say: 'Sekarang, refleksikan pemahamanmu! Jawablah dua pertanyaan dengan singkat.',
    ins: 'Tulis jawabanmu dengan kata-katamu sendiri.',
    hint: 'Ketik jawabanmu',
  },
] as const;

const GATE_ITEMS = [
  { id: 'S07', text: 'Menghubungkan visual, pecahan, dan desimal dalam satu kuantitas' },
  { id: 'S08', text: 'Menjelaskan alasan kesetaraan representasi' },
  { id: 'S09', text: 'Mengubah bentuk representasi secara fleksibel' },
] as const;

export function E03M02Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
  onNextMission,
}: E03M02MissionProps) {
  const { play } = useGameAudio();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [passed, setPassed] = useState<Set<string>>(() => new Set());
  const [mode, setMode] = useState<'check' | 'next'>('check');
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // S06 classify state + Pointer Events drag
  const [placedCards, setPlacedCards] = useState<Set<string>>(() => new Set());
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const doorRefs = useRef<Record<DoorKind, HTMLButtonElement | null>>({
    visual: null,
    pecahan: null,
    desimal: null,
  });
  const [dragState, setDragState] = useState<{
    card: ClassifyCard;
    x: number;
    y: number;
    startX: number;
    startY: number;
    hoverDoor: DoorKind | null;
    moved: boolean;
  } | null>(null);

  // S07
  const [s07Visual, setS07Visual] = useState<Set<string>>(() => new Set());
  const [s07Dec, setS07Dec] = useState<string>('');
  // S08
  const [s08Reasons, setS08Reasons] = useState<Set<string>>(() => new Set());
  // S09
  const [s09Forms, setS09Forms] = useState<Set<string>>(() => new Set());
  // S10
  const [r1, setR1] = useState('');
  const [r2, setR2] = useState('');

  const scene = SCENES[sceneIndex];

  const recordFail = (
    msg: string,
    selected: string[],
    fields: Array<{ label: string; value: string }> = [],
  ) => {
    play('wrong');
    setFeedback({ message: msg, isSuccess: false });
    onRecordWrong({
      step: `${scene.id} · ${scene.title}`,
      prompt: scene.say,
      outcome: 'salah',
      feedback: msg,
      answer: { selected, fields },
    });
  };

  const passCurrentScene = (msg: string) => {
    const attemptIndex = tries + 1;
    const earned = attemptIndex === 1 ? 20 : 10;
    setScore((prev) => Math.min(100, prev + earned));
    const nextPassed = new Set(passed);
    nextPassed.add(scene.id);
    setPassed(nextPassed);
    setMode('next');
    play(sceneIndex === SCENES.length - 1 ? 'complete' : 'correct');
    setFeedback({ message: msg, isSuccess: true });
  };

  const detectHoverDoor = (clientX: number, clientY: number): DoorKind | null => {
    for (const door of ['visual', 'pecahan', 'desimal'] as const) {
      const el = doorRefs.current[door];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
        return door;
      }
    }
    return null;
  };

  const tryPlaceCardAtDoor = (card: ClassifyCard, door: DoorKind) => {
    if (mode === 'next' || placedCards.has(card.id)) return;
    if (card.door === door) {
      play('snap');
      const next = new Set(placedCards);
      next.add(card.id);
      setPlacedCards(next);
      setActiveCardId(null);
      setFeedback({ message: `Tepat! Kartu itu masuk pintu ${door}.`, isSuccess: true });
    } else {
      setTries((t) => t + 1);
      recordFail(
        'Belum tepat. Apakah kartu ini gambar, pecahan a/b, atau angka dengan koma?',
        [`${card.label} -> pintu ${door}`],
      );
      setActiveCardId(null);
    }
  };

  const handlePointerDownCard = (
    e: React.PointerEvent<HTMLButtonElement>,
    card: ClassifyCard,
  ) => {
    if (mode === 'next' || placedCards.has(card.id) || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    play('dragStart');
    setDragState({
      card,
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      hoverDoor: detectHoverDoor(e.clientX, e.clientY),
      moved: false,
    });
  };

  const handlePointerMoveCard = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState) return;
    const hover = detectHoverDoor(e.clientX, e.clientY);
    if (hover && hover !== dragState.hoverDoor) {
      play('dragOver');
    }
    setDragState((prev) =>
      prev
        ? {
            ...prev,
            x: e.clientX,
            y: e.clientY,
            hoverDoor: hover,
            moved:
              prev.moved || Math.hypot(e.clientX - prev.startX, e.clientY - prev.startY) > 5,
          }
        : null,
    );
  };

  const handlePointerUpCard = (
    e: React.PointerEvent<HTMLButtonElement>,
    card: ClassifyCard,
  ) => {
    if (!dragState) return;
    const door = detectHoverDoor(e.clientX, e.clientY);
    const wasMoved = dragState.moved;
    setDragState(null);

    if (door) {
      tryPlaceCardAtDoor(card, door);
    } else if (wasMoved) {
      play('cancel');
    } else {
      play('click');
      setActiveCardId((prev) => (prev === card.id ? null : card.id));
      setFeedback(null);
    }
  };

  const handlePointerCancelCard = () => {
    if (dragState) {
      play('cancel');
      setDragState(null);
    }
  };

  const renderCardContent = (id: string) => {
    switch (id) {
      case '1':
        return <VisualBarModel n={3} d={4} maxWidthClass="max-w-[110px]" />;
      case '2':
        return <StackedFrac n={2} d={5} size="sm" />;
      case '3':
        return <span className="font-display text-xl font-extrabold">0,4</span>;
      case '4':
        return <VisualBarModel n={1} d={2} maxWidthClass="max-w-[110px]" />;
      case '5':
        return <StackedFrac n={7} d={10} size="sm" />;
      default:
        return <span className="font-display text-xl font-extrabold">0,25</span>;
    }
  };

  const handleAction = () => {
    if (finished) {
      if (onNextMission) onNextMission();
      else onBackToMap();
      return;
    }

    if (mode === 'next') {
      if (sceneIndex < SCENES.length - 1) {
        play('whoosh');
        setSceneIndex((prev) => prev + 1);
        setTries(0);
        setMode('check');
        setFeedback(null);
      } else {
        setFinished(true);
        play('star');
        onComplete(
          score,
          `Menyelesaikan Aula Tiga Simbol (klasifikasi 3 pintu simbol, triple 2/5 = 4/10 = 0,4, transformasi 0,75 = 3/4 = 75/100, serta refleksi Misi 2).`,
          [
            'Menghubungkan representasi visual, pecahan, dan desimal dalam satu kuantitas',
            'Menjelaskan alasan kesetaraan dan mengubah bentuk secara fleksibel',
          ],
        );
      }
      return;
    }

    setTries((t) => t + 1);

    if (sceneIndex === 0) {
      if (placedCards.size === 6) {
        passCurrentScene(
          'Bagus! Kamu mengenali tiga bentuk representasi yang dapat menjadi satu kuantitas.',
        );
      } else {
        recordFail('Masukkan semua kartu ke pintunya dulu.', [
          `${placedCards.size} dari 6 kartu ditempatkan`,
        ]);
      }
      return;
    }

    if (sceneIndex === 1) {
      const vKey = [...s07Visual].sort().join('|');
      if (vKey === 'a|b' && s07Dec === '0,4') {
        passCurrentScene(
          'Tepat! 2/5, 4/10, dan 0,4 adalah satu kuantitas yang sama. Kamu berhasil membangun koneksi!',
        );
      } else if (s07Dec === '0,4') {
        recordFail(
          'Desimal benar! Cek model visualnya: pilih semua yang daerah arsirannya sama dengan 2/5.',
          [...s07Visual, s07Dec],
        );
      } else if (vKey === 'a|b') {
        recordFail(
          'Model visual sudah tepat. Desimalnya belum: 0,4 berarti 4 dari 10 bagian.',
          [...s07Visual, s07Dec || '-'],
        );
      } else {
        recordFail(
          'Dua bagian sudah mungkin benar, satu kurang tepat. Ubah 2/5 menjadi per-sepuluh dulu: 2/5 = 4/10.',
          [...s07Visual, s07Dec || '-'],
        );
      }
      return;
    }

    if (sceneIndex === 2) {
      const rKey = [...s08Reasons].sort().join('|');
      if (rKey === 'a|b') {
        passCurrentScene(
          'Penjelasanmu tepat! Kita dapat mengubah pecahan ke bentuk yang setara tanpa mengubah nilainya.',
        );
      } else if (s08Reasons.has('c')) {
        recordFail(
          'Angka yang mirip tidak menjamin nilai sama. Cari alasan berdasarkan bagian dari keseluruhan.',
          [...s08Reasons],
        );
      } else {
        recordFail(
          'Hampir. Masih ada alasan benar lainnya: satu menjelaskan pecahan, satu menjelaskan desimal.',
          [...s08Reasons],
        );
      }
      return;
    }

    if (sceneIndex === 3) {
      const tKey = [...s09Forms].sort().join('|');
      if (tKey === 'a|b') {
        passCurrentScene(
          'Bagus! 0,75 dapat ditulis sebagai 75/100, 3/4 juga sama. Kamu mengubah bentuk tanpa mengubah nilai.',
        );
      } else if (s09Forms.has('c') || s09Forms.has('d')) {
        recordFail(
          'Ada yang belum setara. 0,75 berarti 75 dari 100 bagian, atau 3 dari 4 bagian.',
          [...s09Forms],
        );
      } else {
        recordFail('Hampir. Masih ada bentuk lain yang juga bernilai 0,75.', [...s09Forms]);
      }
      return;
    }

    if (r1.trim().length < 10 || r2.trim().length < 10) {
      recordFail('Ceritakan sedikit lebih panjang, ya. Tidak ada jawaban yang salah!', [], [
        { label: 'Hubungan representasi', value: r1.trim() || '-' },
        { label: 'Bentuk lebih mudah', value: r2.trim() || '-' },
      ]);
    } else {
      passCurrentScene(
        'Refleksimu sangat baik! Kamu sudah memahami hubungan dan kesetaraan berbagai representasi dalam satu kuantitas.',
      );
    }
  };

  const handleRestart = () => {
    setSceneIndex(0);
    setScore(0);
    setTries(0);
    setPassed(new Set());
    setMode('check');
    setFinished(false);
    setFeedback(null);
    setPlacedCards(new Set());
    setActiveCardId(null);
    setS07Visual(new Set());
    setS07Dec('');
    setS08Reasons(new Set());
    setS09Forms(new Set());
    setR1('');
    setR2('');
  };

  const renderStage = () => {
    if (finished) {
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-teal-200 bg-gradient-to-b from-teal-50 to-white p-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-500 text-3xl text-white shadow-md">
            🏛️
          </div>
          <h3 className="font-display text-2xl font-extrabold text-slate-900">Misi 2 Selesai!</h3>
          <p className="max-w-md text-sm text-slate-700">
            Kamu menghubungkan visual, pecahan, dan desimal sebagai satu kuantitas yang sama.
          </p>
          <div className="rounded-2xl border border-teal-200 bg-white px-5 py-2.5 font-display text-lg font-extrabold text-teal-800">
            Skor: {score} / 100
          </div>
        </div>
      );
    }

    if (sceneIndex === 0) {
      const remaining = CLASSIFY_CARDS.filter((c) => !placedCards.has(c.id));
      const countForDoor = (door: DoorKind) =>
        CLASSIFY_CARDS.filter((c) => c.door === door && placedCards.has(c.id)).length;

      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-teal-200 bg-gradient-to-b from-teal-50/70 to-amber-50/40 p-4 sm:p-6">
          <p className="text-center font-display text-sm font-extrabold text-slate-800 sm:text-base">
            Tiga gerbang mewakili cara berbeda menuliskan suatu kuantitas.
          </p>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {(['visual', 'pecahan', 'desimal'] as const).map((door) => {
              const count = countForDoor(door);
              const isHover = dragState?.hoverDoor === door;
              return (
                <button
                  key={door}
                  ref={(el) => {
                    doorRefs.current[door] = el;
                  }}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    if (!activeCardId) return;
                    const card = CLASSIFY_CARDS.find((c) => c.id === activeCardId);
                    if (card) tryPlaceCardAtDoor(card, door);
                  }}
                  className={`flex min-h-[104px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 p-3 transition-all ${
                    isHover || activeCardId
                      ? 'border-teal-500 bg-teal-50 ring-2 ring-teal-200'
                      : 'border-amber-300 bg-white hover:border-teal-400'
                  }`}
                >
                  <span className="text-xl" aria-hidden="true">
                    {door === 'visual' ? '🧱' : door === 'pecahan' ? '➗' : '🔟'}
                  </span>
                  <span className="font-display text-sm font-extrabold capitalize text-slate-900">
                    {door}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-extrabold text-teal-800">
                    {count} / 2
                  </span>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/90 p-3.5">
            {remaining.length === 0 ? (
              <p className="py-3 text-center text-sm font-bold text-emerald-700">
                Semua 6 kartu sudah masuk pintu yang sesuai!
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {remaining.map((card) => {
                  const selected = activeCardId === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      disabled={mode === 'next'}
                      onPointerDown={(e) => handlePointerDownCard(e, card)}
                      onPointerMove={handlePointerMoveCard}
                      onPointerUp={(e) => handlePointerUpCard(e, card)}
                      onPointerCancel={handlePointerCancelCard}
                      style={{ touchAction: 'none' }}
                      aria-label={card.label}
                      className={`flex min-h-[70px] cursor-grab items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-2 transition-all select-none active:cursor-grabbing ${
                        selected
                          ? 'border-teal-600 bg-teal-50 ring-2 ring-teal-200'
                          : 'border-slate-200 bg-white hover:border-teal-400'
                      }`}
                    >
                      <GripHorizontal
                        className="h-3.5 w-3.5 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      {renderCardContent(card.id)}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (sceneIndex === 1) {
      const visuals = [
        { k: 'a', n: 2, d: 5 },
        { k: 'b', n: 4, d: 10 },
        { k: 'c', n: 2, d: 10 },
      ];
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-teal-200 bg-teal-50/60 p-4 sm:p-6">
          <div className="flex items-center gap-3 rounded-2xl border border-teal-200 bg-white px-5 py-3 shadow-xs">
            <span className="text-xs font-extrabold text-slate-600 uppercase">
              Lengkapi triple untuk
            </span>
            <StackedFrac n={2} d={5} size="lg" />
          </div>

          <div className="w-full">
            <p className="mb-2 text-xs font-extrabold text-teal-800 uppercase">
              1. Pilih semua model visual yang setara:
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {visuals.map((item) => {
                const picked = s07Visual.has(item.k);
                return (
                  <button
                    key={item.k}
                    type="button"
                    disabled={mode === 'next'}
                    onClick={() => {
                      play('click');
                      const next = new Set(s07Visual);
                      if (next.has(item.k)) next.delete(item.k);
                      else next.add(item.k);
                      setS07Visual(next);
                      setFeedback(null);
                    }}
                    className={`flex min-h-[72px] items-center justify-center rounded-2xl border-2 p-3 transition-all ${
                      picked
                        ? 'border-teal-600 bg-teal-50 ring-2 ring-teal-200'
                        : 'border-slate-200 bg-white hover:border-teal-300'
                    }`}
                  >
                    <VisualBarModel n={item.n} d={item.d} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="w-full">
            <p className="mb-2 text-xs font-extrabold text-sky-800 uppercase">
              2. Pilih satu desimal yang setara:
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {['0,2', '0,4', '0,25'].map((dec) => {
                const picked = s07Dec === dec;
                return (
                  <button
                    key={dec}
                    type="button"
                    disabled={mode === 'next'}
                    onClick={() => {
                      play('click');
                      setS07Dec(dec);
                      setFeedback(null);
                    }}
                    className={`min-h-[58px] rounded-2xl border-2 font-display text-xl font-extrabold transition-all ${
                      picked
                        ? 'border-sky-600 bg-sky-50 text-sky-950 ring-2 ring-sky-200'
                        : 'border-slate-200 bg-white text-slate-900 hover:border-sky-300'
                    }`}
                  >
                    {dec}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    if (sceneIndex === 2) {
      const reasons = [
        { k: 'a', text: 'A. Penyebut dikali 2, pembilang juga dikali 2.' },
        { k: 'b', text: 'B. Karena 0,4 berarti 4 dari 10 bagian.' },
        { k: 'c', text: 'C. Nilainya sama karena angkanya mirip.' },
      ];
      return (
        <div className="flex flex-col gap-3 rounded-2xl border border-teal-200 bg-teal-50/60 p-4 sm:p-6">
          <p className="font-display text-base font-extrabold text-slate-900">
            Mengapa 2/5 = 4/10 = 0,4?
          </p>
          <div className="flex flex-col gap-2.5">
            {reasons.map((r) => {
              const picked = s08Reasons.has(r.k);
              return (
                <button
                  key={r.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    const next = new Set(s08Reasons);
                    if (next.has(r.k)) next.delete(r.k);
                    else next.add(r.k);
                    setS08Reasons(next);
                    setFeedback(null);
                  }}
                  className={`min-h-[54px] rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition-all ${
                    picked
                      ? 'border-teal-600 bg-teal-50 text-teal-950 ring-2 ring-teal-200'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-teal-300'
                  }`}
                >
                  {r.text}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (sceneIndex === 3) {
      const forms = [
        { k: 'a', n: 3, d: 4 },
        { k: 'b', n: 75, d: 100 },
        { k: 'c', n: 7, d: 5 },
        { k: 'd', n: 3, d: 10 },
      ];
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-teal-200 bg-teal-50/60 p-4 sm:p-6">
          <p className="font-display text-sm font-extrabold text-slate-800 sm:text-base">
            Ubah bentuk representasi berikut!
          </p>
          <div className="rounded-2xl border border-teal-200 bg-white px-7 py-3 font-display text-3xl font-extrabold text-slate-900 shadow-xs">
            0,75
          </div>
          <div className="grid w-full max-w-md grid-cols-2 gap-3 sm:grid-cols-4">
            {forms.map((f) => {
              const picked = s09Forms.has(f.k);
              return (
                <button
                  key={f.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    const next = new Set(s09Forms);
                    if (next.has(f.k)) next.delete(f.k);
                    else next.add(f.k);
                    setS09Forms(next);
                    setFeedback(null);
                  }}
                  className={`flex min-h-[78px] items-center justify-center rounded-2xl border-2 p-3 transition-all ${
                    picked
                      ? 'border-teal-600 bg-teal-50 text-teal-950 ring-2 ring-teal-200'
                      : 'border-slate-200 bg-white text-slate-900 hover:border-teal-300'
                  }`}
                >
                  <StackedFrac n={f.n} d={f.d} />
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    // S10
    return (
      <div className="flex flex-col gap-3 rounded-2xl border border-teal-200 bg-teal-50/60 p-4 sm:p-6">
        <p className="font-display text-sm font-extrabold text-slate-800 sm:text-base">
          Mari refleksikan pemahamanmu!
        </p>
        <textarea
          rows={3}
          disabled={mode === 'next'}
          value={r1}
          onChange={(e) => {
            setR1(e.target.value);
            setFeedback(null);
          }}
          placeholder="1. Apa hubungan antara visual, pecahan, dan desimal?"
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
        />
        <textarea
          rows={3}
          disabled={mode === 'next'}
          value={r2}
          onChange={(e) => {
            setR2(e.target.value);
            setFeedback(null);
          }}
          placeholder="2. Bentuk mana yang lebih mudah menggunakan desimal atau pecahan? Mengapa?"
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
        />
      </div>
    );
  };

  return (
    <>
      <MissionShell
        missionBadge="EPISODE 3 • MISI 2"
        missionTitle="Aula Tiga Simbol"
        missionSubtitle="Menghubungkan tiga representasi (visual, pecahan, dan desimal) secara relasional dan menjelaskan kesetaraannya."
        stageLabel={scene.tag}
        stageTip={scene.hint}
        stageFooter="🏛️ Tiga bentuk berbeda dapat menyatakan satu kuantitas yang sama"
        sceneLabel={`ADEGAN ${scene.id}`}
        progressLabel={`${sceneIndex + 1} dari ${SCENES.length}`}
        progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
        sceneIcon={scene.icon}
        kicker={`SKOR SAAT INI: ${score} / 100`}
        title={finished ? 'Misi 2 Selesai!' : scene.title}
        description={
          finished ? 'Luar biasa! Tiga simbol kini terhubung.' : scene.ins
        }
        feedback={feedback}
        actionLabel={
          finished
            ? onNextMission
              ? 'Lanjut ke Misi 3: Perpustakaan Pola'
              : 'Kembali ke peta misi'
            : mode === 'next'
              ? sceneIndex < SCENES.length - 1
                ? 'Lanjut'
                : 'Selesaikan misi'
              : 'Periksa jawaban'
        }
        onAction={handleAction}
        onRestart={handleRestart}
        onBackToMap={onBackToMap}
        showBackToMapButton={finished}
        tinyNote="Kamu bisa mengubah jawaban sebelum memeriksa."
        stageContent={renderStage()}
        panelExtras={
          <div className="flex flex-col gap-3">
            {!finished && (
              <NpcDialogCard avatar={scene.avatar} speaker={scene.speaker} text={scene.say} />
            )}
            <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-extrabold text-amber-900">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                Skor Misi
              </span>
              <span className="tabular-nums">{score} / 100</span>
            </div>
            <DidacticalGatePanel
              title="Didactical Gate – Representation Equivalence"
              items={GATE_ITEMS}
              passedIds={passed}
            />
          </div>
        }
      />

      {dragState && dragState.moved && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-2xl border-2 border-teal-600 bg-white px-4 py-2 shadow-xl"
          style={{ left: dragState.x, top: dragState.y }}
        >
          {renderCardContent(dragState.card.id)}
        </div>
      )}
    </>
  );
}
