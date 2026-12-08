import { useEffect, useState } from 'react';
import { Award, BookOpen, Check, Landmark, ShoppingBag, Star, Trophy, Waves } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import {
  DidacticalGatePanel,
  NpcDialogCard,
  StackedFrac,
  VisualBarModel,
} from './FractionVisuals';

interface E03ReflectionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
}

const SCENES = [
  {
    id: 'S21',
    tag: 'ORIENT',
    speaker: 'Sage',
    title: 'Orientasi refleksi',
    say: 'Mari rangkum dan pikirkan kembali pengalaman belajarmu.',
    ins: 'Ketuk setiap misi untuk mengingatnya, lalu mulai refleksi.',
    hint: 'Ketuk misi',
  },
  {
    id: 'S22',
    tag: 'SAME',
    speaker: 'Penjaga Gerbang',
    title: 'Apa yang tetap sama?',
    say: 'Apa yang tetap sama pada ketiga representasi ini?',
    ins: 'Pilih satu jawaban.',
    hint: 'Pilih jawaban',
  },
  {
    id: 'S23',
    tag: 'CONNECT',
    speaker: 'Sage',
    title: 'Hubungan antarrepresentasi',
    say: 'Jelaskan hubungan antara gambar, pecahan, desimal, dan garis bilangan tersebut.',
    ins: 'Tulis penjelasan singkat dengan kata-katamu.',
    hint: 'Ketik penjelasan',
  },
  {
    id: 'S24',
    tag: 'MEANING',
    speaker: 'Pustakawan',
    title: 'Makna konversi',
    say: 'Apa yang terjadi ketika 3/4 diubah menjadi 0,75? Apakah nilainya berubah?',
    ins: 'Pilih satu jawaban.',
    hint: 'Pilih jawaban',
  },
  {
    id: 'S25',
    tag: 'STRATEGY',
    speaker: 'Sage',
    title: 'Refleksi strategi',
    say: 'Pilih strategi yang paling sering membantumu, lalu jelaskan alasannya!',
    ins: 'Pilih satu strategi dan tulis alasannya.',
    hint: 'Pilih & jelaskan',
  },
  {
    id: 'S26',
    tag: 'COMPARE',
    speaker: 'Pedagang',
    title: 'Membandingkan kuantitas',
    say: 'Apa langkah paling tepat untuk membandingkan kuantitas berbeda bentuk?',
    ins: 'Pilih satu jawaban.',
    hint: 'Pilih jawaban',
  },
  {
    id: 'S27',
    tag: 'FLEXIBLE',
    speaker: 'Penjaga Gerbang',
    title: 'Fleksibilitas representasi',
    say: 'Apakah ada satu representasi yang selalu paling baik?',
    ins: 'Pilih satu jawaban.',
    hint: 'Pilih jawaban',
  },
  {
    id: 'S28',
    tag: 'AFFECT',
    speaker: 'Penjaga Gerbang',
    title: 'Refleksi perasaan',
    say: 'Bagian mana yang paling menantang dan bagaimana perasaanmu?',
    ins: 'Pilih satu misi dan satu perasaan.',
    hint: 'Pilih jujur',
  },
  {
    id: 'S29',
    tag: 'CONFIDENCE',
    speaker: 'Sage',
    title: 'Cek keyakinan',
    say: 'Seberapa yakin kamu dalam memilih dan menggunakan representasi?',
    ins: 'Pilih 1 sampai 5 bintang.',
    hint: 'Pilih bintang',
  },
  {
    id: 'S30',
    tag: 'COMPLETE',
    speaker: 'Sage',
    title: 'Episode 3 selesai!',
    say: 'Kamu menyelesaikan Episode 3 dengan sangat baik!',
    ins: 'Lihat ringkasan, lalu selesaikan episode.',
    hint: 'Ringkasan',
  },
] as const;

const GATE_ITEMS = [
  { id: 'S22', text: 'Menjelaskan invarian kuantitas pada berbagai representasi' },
  { id: 'S24', text: 'Memahami bahwa konversi hanya mengubah bentuk, bukan nilai' },
  { id: 'S27', text: 'Mengevaluasi strategi dan memilih yang fleksibel sesuai tujuan' },
] as const;

const STRATEGY_LABELS: Record<string, string> = {
  a: 'Pecahan ekuivalen',
  b: 'Pembagian',
  c: 'Model visual',
  d: 'Garis bilangan',
};

const FEELING_LABELS: Record<string, string> = {
  a: 'Percaya diri',
  b: 'Cukup yakin',
  c: 'Masih sulit',
};

export function E03Reflection({
  onComplete,
  onRecordWrong,
  onBackToMap,
}: E03ReflectionProps) {
  const { play, setTheme } = useGameAudio();

  useEffect(() => {
    setTheme('calm');
    return () => {
      setTheme('adventure');
    };
  }, [setTheme]);

  const [sceneIndex, setSceneIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [passed, setPassed] = useState<Set<string>>(() => new Set());
  const [mode, setMode] = useState<'check' | 'next'>('check');
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // Answers per scene
  const [s21Visited, setS21Visited] = useState<Set<number>>(() => new Set());
  const [s22Choice, setS22Choice] = useState('');
  const [s23Text, setS23Text] = useState('');
  const [s24Choice, setS24Choice] = useState('');
  const [s25Strat, setS25Strat] = useState('');
  const [s25Reason, setS25Reason] = useState('');
  const [s26Choice, setS26Choice] = useState('');
  const [s27Choice, setS27Choice] = useState('');
  const [s28Mission, setS28Mission] = useState('');
  const [s28Feeling, setS28Feeling] = useState('');
  const [s29Stars, setS29Stars] = useState('');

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
    const earned = attemptIndex === 1 ? 10 : 5;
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
      onBackToMap();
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
          `Menyelesaikan Ruang Refleksi Episode 3 (Strategi favorit: ${
            STRATEGY_LABELS[s25Strat] || '-'
          }, Misi menantang: Misi ${s28Mission || '-'}, Keyakinan: ${s29Stars || '-'}/5).`,
          [
            'Menjelaskan invarian kuantitas pada berbagai representasi',
            'Mengevaluasi strategi dan memilih representasi secara fleksibel',
          ],
        );
      }
      return;
    }

    setTries((t) => t + 1);

    switch (scene.id) {
      case 'S21':
        passCurrentScene('Siap! Ayo kita ingat kembali pengalamanmu satu per satu.');
        return;

      case 'S22':
        if (!s22Choice) recordFail('Pilih satu jawaban dulu, ya.', []);
        else if (s22Choice === 'a') {
          passCurrentScene(
            'Tepat! Kuantitas atau nilainya tetap sama walaupun bentuk representasinya berbeda.',
          );
        } else {
          recordFail(
            'Perhatikan: ½, gambar, dan 0,5 tampak berbeda. Apa yang tidak berubah?',
            [s22Choice],
          );
        }
        return;

      case 'S23': {
        const t = s23Text.trim();
        if (t.length < 10) {
          recordFail('Tuliskan sedikit lebih panjang, ya.', [], [
            { label: 'Hubungan representasi', value: t || '-' },
          ]);
        } else if (/nilai|sama|kuantitas|setara|ekuivalen|0,6|6\/10|bagian/i.test(t)) {
          passCurrentScene(
            'Penjelasanmu jelas! Kamu menghubungkan beberapa representasi menjadi satu kuantitas.',
          );
        } else {
          recordFail(
            'Coba gunakan kata seperti "nilai sama", "setara", atau "kuantitas" dalam penjelasanmu.',
            [],
            [{ label: 'Hubungan representasi', value: t }],
          );
        }
        return;
      }

      case 'S24':
        if (!s24Choice) recordFail('Pilih satu jawaban dulu, ya.', []);
        else if (s24Choice === 'a') {
          passCurrentScene(
            'Benar! Mengubah pecahan ke desimal hanya mengubah bentuk penulisan, bukan nilainya.',
          );
        } else {
          recordFail(
            '3/4 dan 0,75 ditulis berbeda. Apakah banyaknya (kuantitasnya) ikut berubah?',
            [s24Choice],
          );
        }
        return;

      case 'S25':
        if (!s25Strat) {
          recordFail('Pilih satu strategi dulu, ya.', []);
        } else if (s25Reason.trim().length < 8) {
          recordFail('Tulis alasanmu sedikit lebih panjang, ya.', [STRATEGY_LABELS[s25Strat]], [
            { label: 'Alasan strategi', value: s25Reason.trim() || '-' },
          ]);
        } else {
          passCurrentScene(
            'Terima kasih! Strategi yang cocok membantu kita memahami kuantitas dengan lebih mudah.',
          );
        }
        return;

      case 'S26':
        if (!s26Choice) recordFail('Pilih satu jawaban dulu, ya.', []);
        else if (s26Choice === 'a') {
          passCurrentScene('Tepat! Dengan bentuk yang sama, kuantitas lebih mudah dibandingkan.');
        } else {
          recordFail(
            'Bentuk yang berbeda bisa menyesatkan. Apa yang perlu dilakukan sebelum membandingkan?',
            [s26Choice],
          );
        }
        return;

      case 'S27':
        if (!s27Choice) recordFail('Pilih satu jawaban dulu, ya.', []);
        else if (s27Choice === 'b') {
          passCurrentScene(
            'Bagus! Representasi terbaik bergantung pada tujuan: desimal untuk membandingkan, model visual untuk memahami, dan seterusnya.',
          );
        } else {
          recordFail(
            'Ingat misi-misimu: pada situasi berbeda, strategi yang paling membantu juga berbeda.',
            [s27Choice],
          );
        }
        return;

      case 'S28':
        if (!s28Mission || !s28Feeling) {
          recordFail('Pilih misi dan perasaanmu dulu, ya.', [
            s28Mission || '-',
            s28Feeling || '-',
          ]);
        } else {
          passCurrentScene(
            s28Feeling === 'c'
              ? 'Terima kasih sudah jujur. Wajar merasa sulit; terus berlatih ya, kamu pasti bisa!'
              : 'Terima kasih sudah berbagi perasaanmu!',
          );
        }
        return;

      case 'S29':
        if (!s29Stars) {
          recordFail('Pilih jumlah bintang dulu, ya.', []);
        } else {
          passCurrentScene(
            Number(s29Stars) >= 4
              ? 'Hebat! Keyakinanmu menunjukkan kemajuan belajarmu.'
              : 'Terima kasih sudah jujur. Keyakinan akan tumbuh seiring latihan.',
          );
        }
        return;

      case 'S30':
        passCurrentScene('Selamat! Kamu menguasai representasi pecahan, desimal, dan visual.');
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
    setS21Visited(new Set());
    setS22Choice('');
    setS23Text('');
    setS24Choice('');
    setS25Strat('');
    setS25Reason('');
    setS26Choice('');
    setS27Choice('');
    setS28Mission('');
    setS28Feeling('');
    setS29Stars('');
  };

  const renderStage = () => {
    if (finished) {
      return (
        <div className="flex flex-col items-center gap-2.5 rounded-2xl border border-violet-200 bg-gradient-to-b from-violet-50 via-white to-teal-50 p-4 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-md">
            <Trophy className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="font-display text-xl font-extrabold text-slate-900">
            Episode 3 Selesai!
          </h3>
          <p className="max-w-md text-xs text-slate-700 sm:text-sm">
            Kamu memahami bahwa pecahan, desimal, dan model visual dapat menunjukkan kuantitas yang sama.
          </p>
          <div className="rounded-xl border border-violet-200 bg-white px-4 py-1.5 font-display text-base font-extrabold text-violet-900">
            Skor refleksi: {score} / 100
          </div>
          <p className="text-[11px] font-semibold text-slate-600">
            Strategi favorit: {STRATEGY_LABELS[s25Strat] || '-'} · Paling menantang:{' '}
            {s28Mission ? `Misi ${s28Mission}` : '-'} · Perasaan:{' '}
            {FEELING_LABELS[s28Feeling] || '-'} · Keyakinan:{' '}
            {s29Stars ? `${s29Stars}/5` : '-'}
          </p>
        </div>
      );
    }

    if (scene.id === 'S21') {
      const missions = [
        { Icon: Waves, label: 'Misi 1', topic: 'Kesetaraan' },
        { Icon: Landmark, label: 'Misi 2', topic: 'Keterkaitan' },
        { Icon: BookOpen, label: 'Misi 3', topic: 'Pola' },
        { Icon: ShoppingBag, label: 'Misi 4', topic: 'Penerapan' },
      ] as const;

      return (
        <div className="flex flex-col gap-3 rounded-2xl border border-violet-200 bg-violet-50/60 p-3 sm:p-4">
          <p className="text-center font-display text-xs font-extrabold text-slate-800 sm:text-sm">
            Kamu telah menyelesaikan 4 misi di Episode 3!
          </p>
          <div className="grid grid-cols-4 gap-2">
            {missions.map(({ Icon, label, topic }, idx) => {
              const active = s21Visited.has(idx);
              return (
                <button
                  key={label}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    const next = new Set(s21Visited);
                    if (next.has(idx)) next.delete(idx);
                    else next.add(idx);
                    setS21Visited(next);
                  }}
                  className={`flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-xl border-2 p-2 transition-all ${
                    active
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                      : 'border-violet-200 bg-white text-slate-800 hover:border-violet-400'
                  }`}
                >
                  <Icon className="h-4 w-4 text-violet-600" aria-hidden="true" />
                  <span className="text-[11px] font-extrabold text-slate-500">{label}</span>
                  <span className="font-display text-xs font-extrabold">{topic}</span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (scene.id === 'S22') {
      const options = [
        ['a', 'A. Kuantitas / nilainya sama.'],
        ['b', 'B. Bentuknya sama.'],
        ['c', 'C. Cara menuliskannya sama.'],
      ] as const;

      return (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-violet-200 bg-violet-50/60 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-xl border border-violet-200 bg-white p-2.5 shadow-xs">
            <StackedFrac n={1} d={2} size="sm" />
            <span className="font-bold text-slate-400">=</span>
            <div className="w-24">
              <VisualBarModel n={1} d={2} />
            </div>
            <span className="font-bold text-slate-400">=</span>
            <span className="font-display text-xl font-extrabold text-slate-900">0,5</span>
          </div>
          <div className="flex flex-col gap-1.5">
            {options.map(([k, label]) => (
              <button
                key={k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS22Choice(k);
                  setFeedback(null);
                }}
                className={`min-h-[38px] rounded-xl border-2 px-3 py-1.5 text-left text-xs font-bold transition-all sm:text-sm ${
                  s22Choice === k
                    ? 'border-violet-600 bg-violet-50 text-violet-950 ring-2 ring-violet-200'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-violet-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (scene.id === 'S23') {
      return (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-violet-200 bg-violet-50/60 p-3 sm:p-4">
          <p className="text-center font-display text-xs font-extrabold text-slate-800 sm:text-sm">
            Jelaskan hubungan representasi berikut!
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-xl border border-violet-200 bg-white p-2.5 shadow-xs">
            <div className="w-28">
              <VisualBarModel n={3} d={5} />
            </div>
            <span className="font-bold text-slate-400">=</span>
            <StackedFrac n={3} d={5} size="sm" />
            <span className="font-bold text-slate-400">=</span>
            <span className="font-display text-xl font-extrabold text-slate-900">0,6</span>
          </div>
          <textarea
            rows={2}
            disabled={mode === 'next'}
            value={s23Text}
            onChange={(e) => {
              setS23Text(e.target.value);
              setFeedback(null);
            }}
            placeholder="Tuliskan penjelasanmu…"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-violet-500 focus:outline-none sm:text-sm"
          />
        </div>
      );
    }

    if (scene.id === 'S24') {
      const options = [
        ['a', 'A. Bentuknya berubah, nilainya tetap sama.'],
        ['b', 'B. Nilainya ikut berubah.'],
        ['c', 'C. Bentuk dan nilainya sama-sama tidak berubah.'],
      ] as const;

      return (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-violet-200 bg-violet-50/60 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-xl border border-violet-200 bg-white p-2.5 shadow-xs">
            <StackedFrac n={3} d={4} size="sm" />
            <span className="font-bold text-slate-400">=</span>
            <StackedFrac n={75} d={100} size="sm" />
            <span className="font-bold text-slate-400">=</span>
            <span className="font-display text-xl font-extrabold text-slate-900">0,75</span>
          </div>
          <div className="flex flex-col gap-1.5">
            {options.map(([k, label]) => (
              <button
                key={k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS24Choice(k);
                  setFeedback(null);
                }}
                className={`min-h-[38px] rounded-xl border-2 px-3 py-1.5 text-left text-xs font-bold transition-all sm:text-sm ${
                  s24Choice === k
                    ? 'border-violet-600 bg-violet-50 text-violet-950 ring-2 ring-violet-200'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-violet-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (scene.id === 'S25') {
      return (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-violet-200 bg-violet-50/60 p-3 sm:p-4">
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(STRATEGY_LABELS).map(([k, label]) => (
              <button
                key={k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS25Strat(k);
                  setFeedback(null);
                }}
                className={`min-h-[38px] rounded-xl border-2 px-2.5 py-1.5 text-xs font-extrabold transition-all sm:text-sm ${
                  s25Strat === k
                    ? 'border-violet-600 bg-violet-50 text-violet-950 ring-2 ring-violet-200'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-violet-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <textarea
            rows={2}
            disabled={mode === 'next'}
            value={s25Reason}
            onChange={(e) => {
              setS25Reason(e.target.value);
              setFeedback(null);
            }}
            placeholder="Mengapa strategi itu membantumu?"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-violet-500 focus:outline-none sm:text-sm"
          />
        </div>
      );
    }

    if (scene.id === 'S26') {
      const options = [
        ['a', 'A. Samakan bentuknya dulu, baru bandingkan.'],
        ['b', 'B. Pilih angka yang tampak paling besar.'],
        ['c', 'C. Bandingkan penyebutnya saja.'],
      ] as const;

      return (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-violet-200 bg-violet-50/60 p-3 sm:p-4">
          <p className="text-center font-display text-sm font-extrabold text-slate-800">
            Bandingkan: 3/4, 0,8, dan 7/10
          </p>
          <div className="flex flex-col gap-1.5">
            {options.map(([k, label]) => (
              <button
                key={k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS26Choice(k);
                  setFeedback(null);
                }}
                className={`min-h-[40px] rounded-xl border-2 px-3 py-1.5 text-left text-xs font-bold transition-all sm:text-sm ${
                  s26Choice === k
                    ? 'border-violet-600 bg-violet-50 text-violet-950 ring-2 ring-violet-200'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-violet-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (scene.id === 'S27') {
      const options = [
        ['a', 'A. Ya, selalu satu yang terbaik.'],
        ['b', 'B. Tidak, tergantung tujuan dan masalahnya.'],
      ] as const;

      return (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-violet-200 bg-violet-50/60 p-3 sm:p-4">
          <p className="text-center font-display text-sm font-extrabold text-slate-800">
            Apakah ada satu representasi yang selalu paling baik?
          </p>
          <div className="flex flex-col gap-2">
            {options.map(([k, label]) => (
              <button
                key={k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS27Choice(k);
                  setFeedback(null);
                }}
                className={`min-h-[44px] rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition-all sm:text-sm ${
                  s27Choice === k
                    ? 'border-violet-600 bg-violet-50 text-violet-950 ring-2 ring-violet-200'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-violet-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (scene.id === 'S28') {
      return (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-violet-200 bg-violet-50/60 p-3 sm:p-4">
          <p className="text-center font-display text-xs font-extrabold text-slate-800 sm:text-sm">
            Pilih misi yang paling menantang dan perasaanmu!
          </p>

          <div className="grid grid-cols-4 gap-2">
            {['1', '2', '3', '4'].map((num) => (
              <button
                key={num}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS28Mission(num);
                  setFeedback(null);
                }}
                className={`min-h-[38px] rounded-xl border-2 px-2 py-1.5 text-xs font-extrabold transition-all ${
                  s28Mission === num
                    ? 'border-violet-600 bg-violet-50 text-violet-950 ring-2 ring-violet-200'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-violet-300'
                }`}
              >
                Misi {num}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {Object.entries(FEELING_LABELS).map(([k, label]) => (
              <button
                key={k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS28Feeling(k);
                  setFeedback(null);
                }}
                className={`min-h-[40px] rounded-xl border-2 px-2.5 py-1.5 text-xs font-extrabold transition-all ${
                  s28Feeling === k
                    ? 'border-amber-500 bg-amber-50 text-amber-950 ring-2 ring-amber-200'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (scene.id === 'S29') {
      return (
        <div className="flex flex-col gap-3 rounded-2xl border border-violet-200 bg-violet-50/60 p-3 sm:p-4">
          <p className="text-center font-display text-sm font-extrabold text-slate-800">
            Seberapa yakin kamu sekarang?
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {['1', '2', '3', '4', '5'].map((n) => (
              <button
                key={n}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS29Stars(n);
                  setFeedback(null);
                }}
                aria-label={`${n} bintang`}
                className={`flex min-h-[44px] items-center gap-0.5 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition-all ${
                  s29Stars === n
                    ? 'border-amber-500 bg-amber-50 text-amber-950 ring-2 ring-amber-200'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                }`}
              >
                {Array.from({ length: Number(n) }, (_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                ))}
              </button>
            ))}
          </div>
        </div>
      );
    }

    // S30
    return (
      <div className="flex flex-col gap-3 rounded-2xl border border-violet-200 bg-violet-50/60 p-3 sm:p-4">
        <p className="text-center font-display text-base font-extrabold text-slate-900">
          Episode 3 Selesai!
        </p>
        <div className="grid grid-cols-4 gap-2">
          {['Kesetaraan', 'Keterkaitan', 'Pola', 'Penerapan'].map((badge) => (
            <div
              key={badge}
              className="flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-xl border-2 border-emerald-400 bg-emerald-50 p-2 text-center"
            >
              <Award className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span className="font-display text-[11px] font-extrabold text-emerald-950">
                {badge}
              </span>
              <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE 3 • RUANG REFLEKSI"
      missionTitle="The Chamber of Connected Representations"
      stageLabel={scene.tag}
      stageTip={scene.hint}
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1} dari ${SCENES.length}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      kicker={`SKOR: ${score} / 100`}
      title={finished ? 'Episode 3 Selesai!' : scene.title}
      description={
        finished
          ? 'Luar biasa! Kamu menguasai keterkaitan representasi pecahan dan desimal.'
          : scene.ins
      }
      feedback={feedback}
      actionLabel={
        finished
          ? 'Kembali ke peta misi'
          : mode === 'next'
            ? sceneIndex < SCENES.length - 1
              ? 'Lanjut'
              : 'Selesaikan refleksi'
            : 'Periksa jawaban'
      }
      onAction={handleAction}
      onRestart={handleRestart}
      onBackToMap={onBackToMap}
      showBackToMapButton={finished}
      stageContent={renderStage()}
      panelExtras={
        <div className="flex flex-col gap-2">
          {!finished && (
            <NpcDialogCard speaker={scene.speaker} text={scene.say} />
          )}
          <DidacticalGatePanel
            title="Indikator Keberhasilan Refleksi"
            items={GATE_ITEMS}
            passedIds={passed}
          />
        </div>
      }
    />
  );
}
