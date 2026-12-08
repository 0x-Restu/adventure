import React, { useRef, useState } from 'react';
import { Check, GripHorizontal, Sparkles, Sprout, X } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import { DidacticalGatePanel, NpcDialogCard, StackedFrac } from '../e3/FractionVisuals';

interface E04M01MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
  onNextMission?: () => void;
}

type SortDoor = 'r' | 'i';

interface InfoCard {
  id: string;
  text: string;
  door: SortDoor;
}

const STORY_TEXT =
  'Sebuah kebun menggunakan ¾ bagian lahan untuk tanaman. Dari bagian tersebut, ⅔ digunakan untuk sayuran. Sisanya digunakan untuk jalan dan gudang.';

const S02_CARDS: InfoCard[] = [
  { id: '1', text: '¾ bagian lahan digunakan untuk tanaman', door: 'r' },
  { id: '2', text: '⅔ dari bagian itu digunakan untuk sayuran', door: 'r' },
  { id: '3', text: 'Sisa lahan digunakan untuk jalan dan gudang', door: 'i' },
  { id: '4', text: 'Luas kebun seluruhnya 1 hektar', door: 'i' },
];

const S03_LABELS: Record<string, string> = {
  a: 'Seluruh kebun (1 utuh)',
  b: '¾ bagian digunakan untuk tanaman',
  c: '⅔ dari ¾ untuk sayuran',
  d: 'Luas kebun sayuran = ?',
};

const S03_DISPLAY_ORDER = ['c', 'a', 'd', 'b'] as const;

const SCENES = [
  {
    id: 'S01',
    tag: 'EXPLORE',
    speaker: 'Penjaga Lembah',
    title: 'Menjelajahi situasi',
    say: 'Baca situasinya dengan cermat! Apa yang sedang ditanyakan?',
    ins: 'Baca cerita, lalu pilih pertanyaan yang sedang dicari.',
    hint: 'Baca & pilih',
  },
  {
    id: 'S02',
    tag: 'SORT',
    speaker: 'Penjaga Lembah',
    title: 'Relevan atau tidak?',
    say: 'Pilih informasi yang kamu perlukan untuk menjawab luas kebun sayuran!',
    ins: 'Seret atau ketuk kartu, lalu letakkan ke Relevan atau Tidak diperlukan.',
    hint: 'Seret atau ketuk kartu -> pilihan',
  },
  {
    id: 'S03',
    tag: 'STRUCTURE',
    speaker: 'Sage Lembah',
    title: 'Struktur kuantitatif',
    say: 'Susun hubungan kuantitasnya! Dari bagian mana ⅔ itu diambil?',
    ins: 'Ketuk kartu berurutan dari seluruh kebun ke yang ditanyakan.',
    hint: 'Ketuk berurutan',
  },
  {
    id: 'S04',
    tag: 'MODEL',
    speaker: 'Penjaga Lembah',
    title: 'Bangun model matematika',
    say: 'Pilih model, tentukan ekspresi matematikanya, dan hitung hasilnya!',
    ins: 'Pilih model dan operasi, lalu lengkapi perhitungannya.',
    hint: 'Pilih model & hitung',
  },
  {
    id: 'S05',
    tag: 'INTERPRET',
    speaker: 'Sage Lembah',
    title: 'Tafsirkan hasilnya',
    say: 'Apa arti hasil ½ dalam konteks kebun? Tuliskan kesimpulanmu!',
    ins: 'Pilih tafsiran yang tepat, lalu tulis kesimpulanmu.',
    hint: 'Pilih & tulis',
  },
] as const;

const GATE_ITEMS = [
  { id: 'S02', text: 'Memilih informasi yang relevan' },
  { id: 'S04', text: 'Membangun model matematika yang sesuai' },
  { id: 'S05', text: 'Menginterpretasikan hasil model dalam konteks' },
] as const;

const parseNum = (val: string) => {
  const cleaned = val.trim().replace(',', '.');
  if (!cleaned) return Number.NaN;
  return Number.parseFloat(cleaned);
};

export function E04M01Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
  onNextMission,
}: E04M01MissionProps) {
  const { play } = useGameAudio();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [passed, setPassed] = useState<Set<string>>(() => new Set());
  const [mode, setMode] = useState<'check' | 'next'>('check');
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // S01
  const [s01Q, setS01Q] = useState('');

  // S02 (Pointer Drag + Tap)
  const [s02Placed, setS02Placed] = useState<Record<string, SortDoor>>({});
  const [s02SelectedCard, setS02SelectedCard] = useState<string | null>(null);
  const [dragState, setDragState] = useState<{
    cardId: string;
    x: number;
    y: number;
    hoverDoor: SortDoor | null;
  } | null>(null);
  const doorRefs = useRef<Record<SortDoor, HTMLButtonElement | null>>({ r: null, i: null });

  // S03
  const [s03Seq, setS03Seq] = useState<string[]>([]);

  // S04
  const [s04Model, setS04Model] = useState('');
  const [s04Op, setS04Op] = useState('');
  const [s04N1, setS04N1] = useState('');
  const [s04D1, setS04D1] = useState('');
  const [s04N2, setS04N2] = useState('');
  const [s04D2, setS04D2] = useState('');

  // S05
  const [s05Q, setS05Q] = useState('');
  const [s05Text, setS05Text] = useState('');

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

  const passScene = (msg: string) => {
    const attemptIndex = tries + 1;
    const earned = attemptIndex === 1 ? 20 : 10;
    const nextScore = Math.min(100, score + earned);
    setScore(nextScore);
    setPassed((prev) => new Set(prev).add(scene.id));
    setMode('next');
    play(sceneIndex === SCENES.length - 1 ? 'complete' : 'correct');
    setFeedback({ message: msg, isSuccess: true });
  };

  const detectHoverDoor = (clientX: number, clientY: number): SortDoor | null => {
    for (const door of ['r', 'i'] as const) {
      const rect = doorRefs.current[door]?.getBoundingClientRect();
      if (rect && clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom) {
        return door;
      }
    }
    return null;
  };

  const placeInfoCard = (cardId: string, door: SortDoor) => {
    if (mode === 'next') return;
    const card = S02_CARDS.find((c) => c.id === cardId);
    if (!card) return;
    if (card.door === door) {
      play('snap');
      setS02Placed((prev) => ({ ...prev, [cardId]: door }));
      setS02SelectedCard(null);
      setFeedback({
        message: `Tepat! Informasi ini ${
          door === 'r'
            ? 'kamu pakai untuk menentukan bagian sayuran.'
            : 'tidak diperlukan saat ini untuk menjawab pertanyaan.'
        }`,
        isSuccess: true,
      });
    } else {
      const msg =
        'Tanyakan pada dirimu: apakah informasi ini langsung dipakai untuk menghitung bagian lahan sayuran?';
      recordFail(msg, [card.text], [
        { label: 'Pilihan kategori', value: door === 'r' ? 'Relevan' : 'Tidak diperlukan' },
      ]);
    }
  };

  const handleCardPointerDown = (e: React.PointerEvent<HTMLButtonElement>, cardId: string) => {
    if (mode === 'next' || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    play('dragStart');
    setDragState({
      cardId,
      x: e.clientX,
      y: e.clientY,
      hoverDoor: detectHoverDoor(e.clientX, e.clientY),
    });
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState) return;
    setDragState((prev) =>
      prev
        ? {
            ...prev,
            x: e.clientX,
            y: e.clientY,
            hoverDoor: detectHoverDoor(e.clientX, e.clientY),
          }
        : null,
    );
  };

  const handleCardPointerUp = (e: React.PointerEvent<HTMLButtonElement>, cardId: string) => {
    if (!dragState) return;
    const dropDoor = detectHoverDoor(e.clientX, e.clientY);
    setDragState(null);
    if (dropDoor) {
      placeInfoCard(cardId, dropDoor);
    } else {
      play('click');
      setS02SelectedCard((prev) => (prev === cardId ? null : cardId));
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
        onComplete(
          score,
          `Lembah Model Hidup selesai dengan skor ${score}/100. Siswa memilih informasi relevan, menyusun struktur kuantitatif, membangun model ¾ × ⅔ = ½, dan menafsirkan hasilnya.`,
          [
            'Memilih informasi yang relevan dari konteks kebun',
            'Menyusun struktur hubungan kuantitas bertahap',
            'Membangun model ¾ × ⅔ = 6/12 = ½ dan menafsirkannya',
          ],
        );
      }
      return;
    }

    setTries((prev) => prev + 1);

    if (scene.id === 'S01') {
      if (!s01Q) {
        recordFail('Pilih satu jawaban dulu, ya.', []);
        return;
      }
      if (s01Q === 'a') {
        passScene(
          'Bagus! Kamu mengenali tujuan masalah. Sekarang, ayo tentukan informasi mana yang diperlukan untuk menjawabnya.',
        );
      } else {
        recordFail(
          'Baca lagi: bagian mana dari kebun yang ingin diketahui luasnya? Jangan langsung memilih operasi atau menghitung semua angka.',
          [s01Q.toUpperCase()],
        );
      }
      return;
    }

    if (scene.id === 'S02') {
      const placedCount = Object.keys(s02Placed).length;
      if (placedCount === S02_CARDS.length) {
        passScene(
          'Tepat! Informasi yang relevan adalah ¾ untuk tanaman dan ⅔ untuk sayuran. Sisanya tidak diperlukan.',
        );
      } else {
        recordFail('Pilah semua kartu dulu, ya.', [`Tersusun: ${placedCount}/${S02_CARDS.length}`]);
      }
      return;
    }

    if (scene.id === 'S03') {
      if (s03Seq.length < 4) {
        recordFail('Susun keempat kartu dulu, ya.', s03Seq.map((k) => S03_LABELS[k]));
        return;
      }
      if (s03Seq.join('') === 'abcd') {
        passScene(
          'Bagus! ¾ dari seluruh kebun, lalu ⅔ diambil dari ¾ itu. Hubungan kuantitasmu tepat.',
        );
      } else {
        recordFail(
          '⅔ diambil dari ¾ (bagian tanaman), bukan dari seluruh kebun. Mulailah dari 1 utuh, lalu turun bertahap.',
          s03Seq.map((k) => S03_LABELS[k]),
        );
      }
      return;
    }

    if (scene.id === 'S04') {
      const n1 = parseNum(s04N1);
      const d1 = parseNum(s04D1);
      const n2 = parseNum(s04N2);
      const d2 = parseNum(s04D2);
      const fields = [
        { label: 'Model', value: s04Model || '-' },
        { label: 'Operasi', value: s04Op || '-' },
        { label: 'Hasil awal', value: `${s04N1 || '?'}/${s04D1 || '?'}` },
        { label: 'Sederhana', value: `${s04N2 || '?'}/${s04D2 || '?'}` },
      ];
      if (!s04Model) {
        recordFail('Pilih jenis model dulu, ya.', [], fields);
        return;
      }
      if (s04Op !== 'c') {
        recordFail(
          'Dari ¾ bagian, diambil ⅔-nya. Kata "dari" pada pecahan berarti dikali.',
          [s04Op],
          fields,
        );
        return;
      }
      if (n1 !== 6 || d1 !== 12) {
        recordFail(
          'Kalikan pembilang dengan pembilang dan penyebut dengan penyebut: 3 × 2 dan 4 × 3.',
          [],
          fields,
        );
        return;
      }
      if (n2 === 1 && d2 === 2) {
        passScene(
          'Hebat! Modelmu menunjukkan ¾ × ⅔ = 6/12 = ½. Model ini sesuai dengan situasi di kebun.',
        );
      } else {
        recordFail(
          '6/12 belum paling sederhana. Bagi pembilang dan penyebut dengan 6.',
          [],
          fields,
        );
      }
      return;
    }

    if (scene.id === 'S05') {
      if (!s05Q) {
        recordFail('Pilih satu tafsiran dulu, ya.', []);
        return;
      }
      if (s05Q !== 'a') {
        recordFail(
          'Hasilnya dihitung dari ¾ × ⅔, yaitu bagian dari seluruh kebun. Cek lagi tafsiranmu, ya.',
          [s05Q.toUpperCase()],
        );
        return;
      }
      if (s05Text.trim().length < 8) {
        recordFail('Tuliskan kesimpulanmu sedikit lebih panjang, ya.', [s05Q.toUpperCase()], [
          { label: 'Kesimpulan', value: s05Text.trim() || '(kosong)' },
        ]);
        return;
      }
      passScene(
        'Sangat baik! Kamu menafsirkan hasil model dengan benar dalam situasi nyata: ½ bagian dari seluruh kebun untuk sayuran.',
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
    setS01Q('');
    setS02Placed({});
    setS02SelectedCard(null);
    setDragState(null);
    setS03Seq([]);
    setS04Model('');
    setS04Op('');
    setS04N1('');
    setS04D1('');
    setS04N2('');
    setS04D2('');
    setS05Q('');
    setS05Text('');
  };

  const s02CountR = Object.values(s02Placed).filter((d) => d === 'r').length;
  const s02CountI = Object.values(s02Placed).filter((d) => d === 'i').length;
  const s02Remaining = S02_CARDS.filter((c) => !s02Placed[c.id]);
  const draggedCard = dragState ? S02_CARDS.find((c) => c.id === dragState.cardId) : null;

  const renderStage = () => {
    if (finished) {
      return (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-emerald-50 p-4 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 shadow-xs">
            <Sprout className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="font-display text-xl font-extrabold text-slate-900">Misi 1 Selesai!</h3>
          <p className="max-w-lg text-xs leading-relaxed text-slate-700 sm:text-sm">
            Kamu memilih informasi relevan, membangun model (¾ × ⅔ = ½), dan menafsirkan hasilnya.
          </p>
          <div className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-1.5 text-sm font-extrabold text-amber-800 shadow-xs">
            <Sparkles className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <span>Skor: {score} / 100</span>
          </div>
        </div>
      );
    }

    if (scene.id === 'S01') {
      return (
        <div className="flex flex-col gap-2.5">
          <div className="rounded-xl border border-amber-200 bg-amber-50/75 p-3 text-xs leading-relaxed text-slate-800 sm:text-sm">
            <p className="font-extrabold text-amber-950">Perhatikan situasi berikut!</p>
            <p className="mt-0.5">{STORY_TEXT}</p>
          </div>

          <div className="flex flex-col gap-1.5">
            {[
              { k: 'a', label: 'A. Luas bagian kebun yang digunakan untuk sayuran.' },
              { k: 'b', label: 'B. Jumlah semua angka dalam cerita.' },
              { k: 'c', label: 'C. Berapa lahan untuk jalan dan gudang.' },
            ].map((item) => {
              const selected = s01Q === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS01Q(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[38px] rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition-all active:scale-[0.99] sm:text-sm ${
                    selected
                      ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (scene.id === 'S02') {
      return (
        <div className="flex flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              ref={(el) => {
                doorRefs.current.r = el;
              }}
              type="button"
              disabled={mode === 'next'}
              onClick={() => {
                if (s02SelectedCard) placeInfoCard(s02SelectedCard, 'r');
              }}
              className={`flex min-h-[52px] items-center justify-between rounded-xl border-2 px-3 py-2 text-left text-xs text-white shadow-sm transition-all sm:text-sm ${
                dragState?.hoverDoor === 'r' || s02SelectedCard
                  ? 'border-emerald-200 bg-emerald-600 ring-2 ring-emerald-300'
                  : 'border-emerald-700/20 bg-emerald-600'
              }`}
            >
              <div className="flex items-center gap-1.5 font-extrabold">
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Relevan</span>
              </div>
              <span className="rounded-lg bg-white/20 px-2 py-0.5 text-xs font-extrabold tabular-nums">
                {s02CountR}
              </span>
            </button>

            <button
              ref={(el) => {
                doorRefs.current.i = el;
              }}
              type="button"
              disabled={mode === 'next'}
              onClick={() => {
                if (s02SelectedCard) placeInfoCard(s02SelectedCard, 'i');
              }}
              className={`flex min-h-[52px] items-center justify-between rounded-xl border-2 px-3 py-2 text-left text-xs text-white shadow-sm transition-all sm:text-sm ${
                dragState?.hoverDoor === 'i' || s02SelectedCard
                  ? 'border-amber-200 bg-amber-600 ring-2 ring-amber-300'
                  : 'border-amber-700/20 bg-amber-600'
              }`}
            >
              <div className="flex items-center gap-1.5 font-extrabold">
                <X className="h-4 w-4" aria-hidden="true" />
                <span>Tidak diperlukan</span>
              </div>
              <span className="rounded-lg bg-white/20 px-2 py-0.5 text-xs font-extrabold tabular-nums">
                {s02CountI}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50/75 p-2.5 sm:grid-cols-2">
            {s02Remaining.length === 0 ? (
              <p className="col-span-full py-2 text-center text-xs font-bold text-emerald-800 sm:text-sm">
                Semua informasi sudah dipilah. Ketuk “Periksa jawaban”!
              </p>
            ) : (
              s02Remaining.map((card) => {
                const isSelected = s02SelectedCard === card.id;
                const isDragging = dragState?.cardId === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    disabled={mode === 'next'}
                    onPointerDown={(e) => handleCardPointerDown(e, card.id)}
                    onPointerMove={handleCardPointerMove}
                    onPointerUp={(e) => handleCardPointerUp(e, card.id)}
                    onPointerCancel={() => setDragState(null)}
                    style={{ touchAction: 'none' }}
                    className={`touch-none select-none flex min-h-[42px] items-center justify-between gap-2 rounded-xl border-2 px-3 py-1.5 text-left text-xs font-bold transition-all ${
                      isDragging
                        ? 'opacity-45 border-amber-400 bg-amber-50'
                        : isSelected
                          ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                    }`}
                  >
                    <span>{card.text}</span>
                    <GripHorizontal className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  </button>
                );
              })
            )}
          </div>

          {dragState && draggedCard && (
            <div
              className="pointer-events-none fixed z-50 max-w-xs -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 border-amber-500 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-xl"
              style={{ left: dragState.x, top: dragState.y }}
            >
              {draggedCard.text}
            </div>
          )}
        </div>
      );
    }

    if (scene.id === 'S03') {
      return (
        <div className="flex flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-2">
            {S03_DISPLAY_ORDER.map((k) => {
              const orderIdx = s03Seq.indexOf(k);
              const selected = orderIdx > -1;
              return (
                <button
                  key={k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setFeedback(null);
                    setS03Seq((prev) =>
                      prev.includes(k) ? prev.filter((item) => item !== k) : [...prev, k],
                    );
                  }}
                  className={`flex min-h-[42px] items-center justify-between gap-2 rounded-xl border-2 px-3 py-1.5 text-left text-xs font-bold transition-all active:scale-[0.99] ${
                    selected
                      ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                  }`}
                >
                  <span>{S03_LABELS[k]}</span>
                  {selected && (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-600 text-[10px] font-extrabold text-white">
                      {orderIdx + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[0, 1, 2, 3].map((slotIdx) => {
              const k = s03Seq[slotIdx];
              return (
                <div
                  key={slotIdx}
                  className={`flex min-h-[36px] items-center rounded-xl border px-2.5 py-1.5 text-xs font-bold ${
                    k
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                      : 'border-dashed border-slate-300 bg-slate-50 text-slate-500'
                  }`}
                >
                  <span>
                    {slotIdx + 1}. {k ? S03_LABELS[k] : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (scene.id === 'S04') {
      const opSymbol = s04Op === 'a' ? '+' : s04Op === 'b' ? '−' : s04Op === 'c' ? '×' : s04Op === 'd' ? '÷' : '?';
      return (
        <div className="flex flex-col gap-2">
          <div>
            <p className="mb-1 text-[11px] font-extrabold tracking-wide text-slate-600 uppercase">
              1. Pilih bentuk model
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { k: 'a', label: 'Area' },
                { k: 'b', label: 'Batang' },
                { k: 'c', label: 'Garis bil.' },
                { k: 'd', label: 'Simbol' },
              ].map((item) => {
                const selected = s04Model === item.k;
                return (
                  <button
                    key={item.k}
                    type="button"
                    disabled={mode === 'next'}
                    onClick={() => {
                      play('click');
                      setS04Model(item.k);
                      setFeedback(null);
                    }}
                    className={`min-h-[34px] rounded-xl border-2 px-2 py-1 text-xs font-extrabold transition-all ${
                      selected
                        ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-amber-300'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {s04Model === 'a' && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 py-1.5">
              <p className="text-[11px] font-bold text-slate-600">
                Area: ¾ tanaman, ⅔ sayuran
              </p>
              <div className="grid w-32 grid-cols-4 gap-0.5 rounded-lg border border-slate-300 bg-white p-1">
                {Array.from({ length: 12 }, (_, idx) => {
                  const row = Math.floor(idx / 4);
                  const col = idx % 4;
                  const inPlant = col < 3;
                  const inVeg = inPlant && row < 2;
                  return (
                    <span
                      key={idx}
                      className={`h-3 rounded-xs border ${
                        inVeg
                          ? 'border-emerald-600 bg-emerald-500'
                          : inPlant
                            ? 'border-amber-400 bg-amber-200'
                            : 'border-slate-200 bg-slate-100'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <p className="mb-1 text-[11px] font-extrabold tracking-wide text-slate-600 uppercase">
              2. Pilih operasi
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { k: 'a', label: '+' },
                { k: 'b', label: '−' },
                { k: 'c', label: '×' },
                { k: 'd', label: '÷' },
              ].map((item) => {
                const selected = s04Op === item.k;
                return (
                  <button
                    key={item.k}
                    type="button"
                    disabled={mode === 'next'}
                    onClick={() => {
                      play('click');
                      setS04Op(item.k);
                      setFeedback(null);
                    }}
                    className={`min-h-[34px] rounded-xl border-2 text-base font-extrabold transition-all ${
                      selected
                        ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/90 p-2.5">
            <StackedFrac n={3} d={4} size="sm" />
            <span className="font-display text-lg font-extrabold text-amber-700">{opSymbol}</span>
            <StackedFrac n={2} d={3} size="sm" />
            <span className="font-display text-lg font-extrabold text-slate-500">=</span>

            <div className="inline-flex flex-col items-center gap-0.5">
              <input
                type="text"
                inputMode="decimal"
                aria-label="Pembilang hasil"
                placeholder="?"
                disabled={mode === 'next'}
                value={s04N1}
                onChange={(e) => {
                  setS04N1(e.target.value);
                  setFeedback(null);
                }}
                className="h-8 w-12 rounded-lg border-2 border-slate-300 bg-white text-center text-sm font-extrabold text-slate-900 focus:border-amber-500 focus:outline-none"
              />
              <span className="h-0.5 w-12 bg-slate-800" />
              <input
                type="text"
                inputMode="decimal"
                aria-label="Penyebut hasil"
                placeholder="?"
                disabled={mode === 'next'}
                value={s04D1}
                onChange={(e) => {
                  setS04D1(e.target.value);
                  setFeedback(null);
                }}
                className="h-8 w-12 rounded-lg border-2 border-slate-300 bg-white text-center text-sm font-extrabold text-slate-900 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <span className="font-display text-lg font-extrabold text-slate-500">=</span>

            <div className="inline-flex flex-col items-center gap-0.5">
              <input
                type="text"
                inputMode="decimal"
                aria-label="Pembilang sederhana"
                placeholder="?"
                disabled={mode === 'next'}
                value={s04N2}
                onChange={(e) => {
                  setS04N2(e.target.value);
                  setFeedback(null);
                }}
                className="h-8 w-12 rounded-lg border-2 border-slate-300 bg-white text-center text-sm font-extrabold text-slate-900 focus:border-amber-500 focus:outline-none"
              />
              <span className="h-0.5 w-12 bg-slate-800" />
              <input
                type="text"
                inputMode="decimal"
                aria-label="Penyebut sederhana"
                placeholder="?"
                disabled={mode === 'next'}
                value={s04D2}
                onChange={(e) => {
                  setS04D2(e.target.value);
                  setFeedback(null);
                }}
                className="h-8 w-12 rounded-lg border-2 border-slate-300 bg-white text-center text-sm font-extrabold text-slate-900 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50/75 px-3 py-2 text-xs font-bold text-amber-950 sm:text-sm">
          <span>Hasil perhitungan:</span>
          <StackedFrac n={1} d={2} size="sm" />
        </div>

        <div className="flex flex-col gap-1.5">
          {[
            { k: 'a', label: 'A. Sayuran menempati setengah dari seluruh luas kebun.' },
            { k: 'b', label: 'B. Sayuran menempati setengah dari bagian tanaman saja.' },
            { k: 'c', label: 'C. Sayuran menempati ½ hektar.' },
          ].map((item) => {
            const selected = s05Q === item.k;
            return (
              <button
                key={item.k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS05Q(item.k);
                  setFeedback(null);
                }}
                className={`min-h-[36px] rounded-xl border-2 px-3 py-1.5 text-left text-xs font-bold transition-all active:scale-[0.99] sm:text-sm ${
                  selected
                    ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div>
          <label htmlFor="e4m1-s05" className="mb-1 block text-xs font-extrabold text-slate-700">
            Kesimpulanmu
          </label>
          <textarea
            id="e4m1-s05"
            rows={2}
            disabled={mode === 'next'}
            value={s05Text}
            onChange={(e) => {
              setS05Text(e.target.value);
              setFeedback(null);
            }}
            placeholder="Artinya, bagian kebun untuk sayuran adalah … dari …"
            className="w-full rounded-xl border-2 border-slate-200 bg-white p-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none sm:text-sm"
          />
        </div>
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE 4 · MISI 1"
      missionTitle="Lembah Model Hidup"
      stageLabel={scene.tag}
      stageTip={scene.hint}
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1} dari ${SCENES.length} · Skor ${score}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      kicker={scene.tag}
      title={finished ? 'Misi 1 Selesai!' : scene.title}
      description={finished ? 'Luar biasa! Modelmu hidup di lembah ini.' : scene.ins}
      feedback={feedback}
      actionLabel={
        finished
          ? onNextMission
            ? 'Lanjut ke Misi 2: Ruang Validasi Model'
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
      showBackToMapButton
      stageContent={renderStage()}
      panelExtras={
        <div className="flex flex-col gap-2">
          <NpcDialogCard speaker={scene.speaker} text={scene.say} />
          <DidacticalGatePanel
            title="Didactical Gate – Situation-to-Model"
            items={GATE_ITEMS}
            passedIds={passed}
          />
        </div>
      }
    />
  );
}
