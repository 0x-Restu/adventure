import { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import {
  DidacticalGatePanel,
  NpcDialogCard,
  StackedFrac,
} from './FractionVisuals';

interface E03M04MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
  onGoToReflection?: () => void;
}

const SCENES = [
  {
    id: 'S16',
    tag: 'EXPLORE',
    speaker: 'Pedagang',
    avatar: '🛒',
    icon: '🍎',
    title: 'Menjelajah pasar',
    say: 'Di sini ada beberapa pilihan buah. Perhatikan label kuantitasnya! Kamu akan membantu pembeli menentukan pilihan terbaik.',
    ins: 'Ketuk setiap label untuk membacanya.',
    hint: 'Ketuk label A, B, C',
  },
  {
    id: 'S17',
    tag: 'REPRESENT',
    speaker: 'Penjaga Gerbang',
    avatar: '🏛️',
    icon: '⚖️',
    title: 'Satukan bahasanya',
    say: 'Agar lebih mudah dibandingkan, pilih satu cara untuk menyamakan bentuk ketiga kuantitas itu!',
    ins: 'Pilih strategi, lalu tulis A dan C dalam desimal.',
    hint: 'Pilih strategi',
  },
  {
    id: 'S18',
    tag: 'COMPARE',
    speaker: 'Sage',
    avatar: '🧙',
    icon: '📊',
    title: 'Bandingkan dan urutkan',
    say: 'Setelah disajikan dalam bentuk yang sama, urutkan kuantitasnya dari yang paling kecil hingga terbesar!',
    ins: 'Ketuk kartu berurutan: terkecil lebih dulu. Ketuk lagi untuk membatalkan.',
    hint: 'Ketuk berurutan',
  },
  {
    id: 'S19',
    tag: 'DECIDE',
    speaker: 'Pedagang',
    avatar: '🛒',
    icon: '🧭',
    title: 'Pilih representasi terbaik',
    say: 'Menurutmu, representasi mana yang paling efektif untuk menyelesaikan masalah ini? Jelaskan alasanmu!',
    ins: 'Pilih representasi dan alasan yang tepat.',
    hint: 'Pilih & beri alasan',
  },
  {
    id: 'S20',
    tag: 'APPLY',
    speaker: 'Sage',
    avatar: '🧙',
    icon: '🏆',
    title: 'Keputusan akhir',
    say: 'Sekarang, ambil keputusan: buah mana yang paling banyak? Tuliskan alasannya dengan singkat.',
    ins: 'Pilih buah dan alasan perbandingannya.',
    hint: 'Pilih & beri alasan',
  },
] as const;

const GATE_ITEMS = [
  { id: 'S17', text: 'Menggunakan representasi yang sesuai untuk membandingkan kuantitas' },
  { id: 'S18', text: 'Mengurutkan kuantitas secara tepat' },
  { id: 'S20', text: 'Mengambil keputusan berdasarkan perbandingan yang masuk akal' },
] as const;

const S16_INFO: Record<string, string> = {
  a: 'Label A: ¾ kg = 3 dari 4 bagian sama besar.',
  b: 'Label B: 0,8 kg = 8 dari 10 bagian sama besar.',
  c: 'Label C: 3 dari 4 bagian, sama dengan ¾.',
};

const S18_LABELS: Record<string, string> = {
  a: '3/4',
  b: '0,8',
  c: '7/10',
};

function parseDec(raw: string): number {
  return parseFloat(String(raw).trim().replace(',', '.'));
}

export function E03M04Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
  onGoToReflection,
}: E03M04MissionProps) {
  const { play } = useGameAudio();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [passed, setPassed] = useState<Set<string>>(() => new Set());
  const [mode, setMode] = useState<'check' | 'next'>('check');
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // S16
  const [readLabels, setReadLabels] = useState<Set<string>>(() => new Set());
  const [activeInfo, setActiveInfo] = useState('Ketuk label untuk membacanya.');
  // S17
  const [s17Strat, setS17Strat] = useState('');
  const [s17A, setS17A] = useState('');
  const [s17C, setS17C] = useState('');
  // S18
  const [s18Seq, setS18Seq] = useState<string[]>([]);
  // S19
  const [s19Rep, setS19Rep] = useState('');
  const [s19Why, setS19Why] = useState('');
  // S20
  const [s20Fruit, setS20Fruit] = useState('');
  const [s20Why, setS20Why] = useState('');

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

  const handleAction = () => {
    if (finished) {
      if (onGoToReflection) onGoToReflection();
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
          `Menyelesaikan Pasar Kuantitas (menyamakan 3/4 = 0,75; mengurutkan 7/10 < 3/4 < 0,8; memilih representasi perbandingan; dan menentukan B 0,8 kg terbesar).`,
          [
            'Menggunakan representasi yang sesuai untuk membandingkan kuantitas',
            'Mengurutkan campuran pecahan dan desimal serta mengambil keputusan beralasan',
          ],
        );
      }
      return;
    }

    setTries((t) => t + 1);

    if (sceneIndex === 0) {
      if (readLabels.size === 3) {
        passCurrentScene(
          'Bagus! Kamu membaca semua label. Sekarang, mari bandingkan kuantitasnya agar bisa memilih dengan tepat.',
        );
      } else {
        recordFail('Baca ketiga label dulu, ya.', [...readLabels]);
      }
      return;
    }

    if (sceneIndex === 1) {
      if (!s17Strat) {
        recordFail('Pilih satu strategi dulu, ya.', []);
        return;
      }
      if (parseDec(s17A) === 0.75 && parseDec(s17C) === 0.75) {
        passCurrentScene(
          'Strategi tepat! Dengan bahasa yang sama, A dan C ternyata 0,75 sedangkan B 0,8. Kini mudah dibandingkan.',
        );
      } else {
        recordFail(
          'Ubah 3/4 ke penyebut 100: 75/100 = ? Ingat, "3 dari 4 bagian" sama dengan 3/4.',
          [s17Strat],
          [
            { label: 'A (3/4)', value: s17A || '-' },
            { label: 'C (3 dari 4)', value: s17C || '-' },
          ],
        );
      }
      return;
    }

    if (sceneIndex === 2) {
      if (s18Seq.length < 3) {
        recordFail('Urutkan ketiganya dulu.', s18Seq.map((k) => S18_LABELS[k]));
        return;
      }
      if (s18Seq.join('') === 'cab') {
        passCurrentScene('Urutan yang benar! 0,70 < 0,75 < 0,80, jadi 7/10 < 3/4 < 0,8.');
      } else {
        recordFail(
          'Ubah ketiganya ke desimal dulu: 3/4 = 0,75; 7/10 = 0,70. Bandingkan 0,8 dengan 0,80.',
          s18Seq.map((k) => S18_LABELS[k]),
        );
      }
      return;
    }

    if (sceneIndex === 3) {
      if (!s19Rep || !s19Why) {
        recordFail('Pilih representasi dan alasannya dulu, ya.', [
          s19Rep || '-',
          s19Why || '-',
        ]);
        return;
      }
      if (s19Why !== 'a') {
        recordFail(
          'Alasannya perlu tentang cara membandingkan nilai, bukan selera atau panjang angka.',
          [s19Rep, s19Why],
        );
        return;
      }
      passCurrentScene(
        s19Rep === 'a'
          ? 'Alasanmu masuk akal! Desimal mudah dibandingkan karena ketiganya dapat ditulis dalam bentuk satuan yang sama.'
          : 'Pilihanmu bisa dipakai, asalkan semua bentuk disamakan dulu. Desimal biasanya paling cepat untuk membandingkan.',
      );
      return;
    }

    if (!s20Fruit || !s20Why) {
      recordFail('Pilih buah dan alasannya dulu, ya.', [s20Fruit || '-', s20Why || '-']);
      return;
    }
    if (s20Fruit !== 'b') {
      recordFail(
        'Ubah ketiganya ke desimal dulu: 0,75; 0,8; 0,70. Mana yang terbesar?',
        [s20Fruit, s20Why],
      );
      return;
    }
    if (s20Why !== 'a') {
      recordFail(
        'Pilihan benar! Tetapi alasannya perlu membandingkan nilai: 0,8 = 0,80 dibanding 0,75 dan 0,70.',
        [s20Fruit, s20Why],
      );
      return;
    }
    passCurrentScene(
      'Luar biasa! Keputusanmu tepat dan alasannya masuk akal. Kamu memakai representasi untuk mengambil keputusan dalam situasi nyata.',
    );
  };

  const handleRestart = () => {
    setSceneIndex(0);
    setScore(0);
    setTries(0);
    setPassed(new Set());
    setMode('check');
    setFinished(false);
    setFeedback(null);
    setReadLabels(new Set());
    setActiveInfo('Ketuk label untuk membacanya.');
    setS17Strat('');
    setS17A('');
    setS17C('');
    setS18Seq([]);
    setS19Rep('');
    setS19Why('');
    setS20Fruit('');
    setS20Why('');
  };

  const renderStage = () => {
    if (finished) {
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-teal-200 bg-gradient-to-b from-teal-50 to-white p-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-500 text-3xl text-white shadow-md">
            🛒
          </div>
          <h3 className="font-display text-2xl font-extrabold text-slate-900">Misi 4 Selesai!</h3>
          <p className="max-w-md text-sm text-slate-700">
            Kamu memakai berbagai representasi untuk membandingkan, mengurutkan, dan mengambil keputusan.
          </p>
          <div className="rounded-2xl border border-teal-200 bg-white px-5 py-2.5 font-display text-lg font-extrabold text-teal-800">
            Skor: {score} / 100
          </div>
        </div>
      );
    }

    if (sceneIndex === 0) {
      const crates = [
        { k: 'a', emoji: '🍎', title: 'A', body: <StackedFrac n={3} d={4} size="sm" />, suffix: 'kg' },
        { k: 'b', emoji: '🍊', title: 'B', body: <span className="font-display text-lg font-extrabold">0,8 kg</span>, suffix: '' },
        { k: 'c', emoji: '🍌', title: 'C', body: <span className="text-sm font-extrabold">3 dari 4 bagian</span>, suffix: '' },
      ];
      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 sm:p-6">
          <p className="text-center font-display text-sm font-extrabold text-slate-800 sm:text-base">
            Selamat datang di Pasar Kuantitas! Bacalah label pada setiap barang.
          </p>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {crates.map((crate) => {
              const read = readLabels.has(crate.k);
              return (
                <button
                  key={crate.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    const next = new Set(readLabels);
                    next.add(crate.k);
                    setReadLabels(next);
                    setActiveInfo(S16_INFO[crate.k]);
                    setFeedback(null);
                  }}
                  className={`relative flex min-h-[120px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 p-3 text-center transition-all ${
                    read
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                      : 'border-amber-200 bg-white text-slate-900 hover:border-amber-400'
                  }`}
                >
                  <span className="text-3xl" aria-hidden="true">
                    {crate.emoji}
                  </span>
                  <span className="text-xs font-extrabold text-slate-500">{crate.title}</span>
                  <div className="flex items-center gap-1">
                    {crate.body}
                    {crate.suffix && <span className="text-xs font-bold">{crate.suffix}</span>}
                  </div>
                  {read && (
                    <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-amber-200 bg-white px-4 py-3 text-center text-sm font-bold text-slate-800">
            {activeInfo}
          </div>
        </div>
      );
    }

    if (sceneIndex === 1) {
      const strats = [
        ['a', 'Semua ke desimal'],
        ['b', 'Semua ke pecahan'],
        ['c', 'Model visual'],
        ['d', 'Garis bilangan'],
      ] as const;

      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 sm:p-6">
          <p className="text-center font-display text-sm font-extrabold text-slate-800 sm:text-base">
            Pilih cara menyamakan bentuk untuk membandingkan!
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            {strats.map(([k, label]) => {
              const picked = s17Strat === k;
              return (
                <button
                  key={k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS17Strat(k);
                    setFeedback(null);
                  }}
                  className={`min-h-[48px] rounded-2xl border-2 px-3 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                    picked
                      ? 'border-teal-600 bg-teal-50 text-teal-950 ring-2 ring-teal-200'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-teal-300'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-white p-3">
              <span className="text-xs font-extrabold text-slate-600">A</span>
              <StackedFrac n={3} d={4} size="sm" />
              <span className="font-bold">=</span>
              <input
                type="text"
                inputMode="decimal"
                disabled={mode === 'next'}
                value={s17A}
                onChange={(e) => {
                  setS17A(e.target.value);
                  setFeedback(null);
                }}
                placeholder="0,__"
                aria-label="Desimal untuk A"
                className="h-10 w-20 rounded-xl border-2 border-slate-200 bg-slate-50 text-center font-display text-base font-extrabold text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-white p-3 font-display text-lg font-extrabold text-slate-900">
              <span className="text-xs font-extrabold text-slate-600">B</span> 0,8
            </div>

            <div className="flex items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-white p-3">
              <span className="text-xs font-extrabold text-slate-600">C 3/4 =</span>
              <input
                type="text"
                inputMode="decimal"
                disabled={mode === 'next'}
                value={s17C}
                onChange={(e) => {
                  setS17C(e.target.value);
                  setFeedback(null);
                }}
                placeholder="0,__"
                aria-label="Desimal untuk C"
                className="h-10 w-20 rounded-xl border-2 border-slate-200 bg-slate-50 text-center font-display text-base font-extrabold text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      );
    }

    if (sceneIndex === 2) {
      const cards = [
        { k: 'a', content: <StackedFrac n={3} d={4} /> },
        { k: 'b', content: <span className="font-display text-2xl font-extrabold">0,8</span> },
        { k: 'c', content: <StackedFrac n={7} d={10} /> },
      ];
      const slotTitles = ['Terkecil', 'Tengah', 'Terbesar'];

      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 sm:p-6">
          <p className="text-center font-display text-sm font-extrabold text-slate-800 sm:text-base">
            Urutkan dari terkecil ke terbesar!
          </p>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {cards.map((card) => {
              const orderIdx = s18Seq.indexOf(card.k);
              const picked = orderIdx > -1;
              return (
                <button
                  key={card.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    if (picked) {
                      setS18Seq(s18Seq.filter((item) => item !== card.k));
                    } else {
                      setS18Seq([...s18Seq, card.k]);
                    }
                    setFeedback(null);
                  }}
                  className={`relative flex min-h-[78px] items-center justify-center rounded-2xl border-2 p-3 transition-all ${
                    picked
                      ? 'border-teal-600 bg-teal-50 text-teal-950 ring-2 ring-teal-200'
                      : 'border-slate-200 bg-white text-slate-900 hover:border-teal-300'
                  }`}
                >
                  {card.content}
                  {picked && (
                    <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-teal-600 text-xs font-extrabold text-white">
                      {orderIdx + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {slotTitles.map((title, idx) => (
              <div
                key={title}
                className="flex flex-col items-center rounded-xl border border-amber-200 bg-white p-2.5 text-center"
              >
                <span className="text-[11px] font-bold text-slate-500 uppercase">{title}</span>
                <span className="mt-1 font-display text-base font-extrabold text-teal-900">
                  {s18Seq[idx] ? S18_LABELS[s18Seq[idx]] : '—'}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (sceneIndex === 3) {
      const reps = [
        ['a', 'Desimal'],
        ['b', 'Pecahan'],
        ['c', 'Model visual'],
        ['d', 'Garis bilangan'],
      ] as const;
      const whys = [
        ['a', 'Karena ketiganya dapat ditulis dalam bentuk yang sama sehingga mudah dibandingkan.'],
        ['b', 'Karena angkanya lebih pendek.'],
        ['c', 'Karena saya lebih suka bentuk itu.'],
      ] as const;

      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 sm:p-6">
          <p className="text-center text-sm font-bold text-slate-800">
            Pembeli ingin tahu buah mana paling banyak: A (¾ kg), B (0,8 kg), C (7/10 kg).
          </p>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {reps.map(([k, label]) => (
              <button
                key={k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS19Rep(k);
                  setFeedback(null);
                }}
                className={`min-h-[48px] rounded-2xl border-2 px-3 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                  s19Rep === k
                    ? 'border-teal-600 bg-teal-50 text-teal-950 ring-2 ring-teal-200'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-teal-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            {whys.map(([k, label]) => (
              <button
                key={k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS19Why(k);
                  setFeedback(null);
                }}
                className={`min-h-[50px] rounded-2xl border-2 px-4 py-2.5 text-left text-xs font-bold transition-all sm:text-sm ${
                  s19Why === k
                    ? 'border-sky-600 bg-sky-50 text-sky-950 ring-2 ring-sky-200'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      );
    }

    // S20
    const finalCrates = [
      { k: 'a', emoji: '🍎', title: 'A', body: <StackedFrac n={3} d={4} size="sm" />, suffix: 'kg' },
      { k: 'b', emoji: '🍊', title: 'B', body: <span className="font-display text-lg font-extrabold">0,8 kg</span>, suffix: '' },
      { k: 'c', emoji: '🍌', title: 'C', body: <StackedFrac n={7} d={10} size="sm" />, suffix: 'kg' },
    ];
    const finalReasons = [
      ['a', 'Karena 0,8 lebih besar dari 0,75 (3/4) dan 0,70 (7/10).'],
      ['b', 'Karena 8 lebih besar dari 3 dan 7.'],
      ['c', 'Karena pecahan selalu lebih besar daripada desimal.'],
    ] as const;

    return (
      <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 sm:p-6">
        <p className="text-center font-display text-sm font-extrabold text-slate-800 sm:text-base">
          Keputusan akhirmu! Mana yang paling banyak?
        </p>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {finalCrates.map((crate) => (
            <button
              key={crate.k}
              type="button"
              disabled={mode === 'next'}
              onClick={() => {
                play('click');
                setS20Fruit(crate.k);
                setFeedback(null);
              }}
              className={`flex min-h-[112px] flex-col items-center justify-center gap-1 rounded-2xl border-2 p-3 transition-all ${
                s20Fruit === crate.k
                  ? 'border-teal-600 bg-teal-50 text-teal-950 ring-2 ring-teal-200'
                  : 'border-slate-200 bg-white text-slate-900 hover:border-teal-300'
              }`}
            >
              <span className="text-3xl" aria-hidden="true">
                {crate.emoji}
              </span>
              <span className="text-xs font-extrabold text-slate-500">{crate.title}</span>
              <div className="flex items-center gap-1">
                {crate.body}
                {crate.suffix && <span className="text-xs font-bold">{crate.suffix}</span>}
              </div>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          {finalReasons.map(([k, label]) => (
            <button
              key={k}
              type="button"
              disabled={mode === 'next'}
              onClick={() => {
                play('click');
                setS20Why(k);
                setFeedback(null);
              }}
              className={`min-h-[50px] rounded-2xl border-2 px-4 py-2.5 text-left text-xs font-bold transition-all sm:text-sm ${
                s20Why === k
                  ? 'border-sky-600 bg-sky-50 text-sky-950 ring-2 ring-sky-200'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE 3 • MISI 4"
      missionTitle="Pasar Kuantitas"
      missionSubtitle="Menggunakan berbagai representasi pecahan dan desimal secara fleksibel untuk membandingkan, mengurutkan, dan mengambil keputusan dalam konteks nyata."
      stageLabel={scene.tag}
      stageTip={scene.hint}
      stageFooter="🛒 Samakan bentuk representasi sebelum membandingkan kuantitas"
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1} dari ${SCENES.length}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      sceneIcon={scene.icon}
      kicker={`SKOR SAAT INI: ${score} / 100`}
      title={finished ? 'Misi 4 Selesai!' : scene.title}
      description={
        finished ? 'Keputusan yang hebat! Pasar Kuantitas puas.' : scene.ins
      }
      feedback={feedback}
      actionLabel={
        finished
          ? onGoToReflection
            ? 'Lanjut ke Ruang Refleksi Episode 3'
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
  );
}
