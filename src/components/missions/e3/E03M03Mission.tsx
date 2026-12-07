import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import {
  DidacticalGatePanel,
  NpcDialogCard,
  StackedFrac,
} from './FractionVisuals';

interface E03M03MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
  onNextMission?: () => void;
}

const SCENES = [
  {
    id: 'S11',
    tag: 'OBSERVE',
    icon: '📖',
    title: 'Membaca rak pola',
    say: 'Perhatikan beberapa pasangan pecahan dan desimal ini. Apa hubungan penyebut 10 atau 100 dengan letak koma desimal?',
    ins: 'Amati pasangan, lalu pilih kesimpulan yang tepat.',
    hint: 'Amati polanya',
  },
  {
    id: 'S12',
    tag: 'CONVERT',
    icon: '🔧',
    title: 'Dari pecahan ke desimal',
    say: 'Ubah 3/4 menjadi pecahan berpenyebut 100 terlebih dahulu, lalu tulis dalam bentuk desimal.',
    ins: 'Isi pengali, pembilang baru, dan desimalnya.',
    hint: 'Isi titik-titiknya',
  },
  {
    id: 'S13',
    tag: 'STRATEGIZE',
    icon: '🧭',
    title: 'Memilih strategi',
    say: '3/5 dapat diubah menjadi desimal dengan beberapa cara. Pilih satu strategi dan jelaskan hasilnya!',
    ins: 'Pilih satu strategi, lalu tulis hasil desimalnya.',
    hint: 'Pilih strategi',
  },
  {
    id: 'S14',
    tag: 'INVESTIGATE',
    icon: '🔍',
    title: 'Menyelidiki pola desimal',
    say: 'Amati hasil konversi beberapa pecahan. Apakah semua pecahan menjadi desimal dengan pola yang sama?',
    ins: 'Lengkapi tabel, lalu pilih pola yang kamu simpulkan.',
    hint: 'Isi tabel & pilih pola',
  },
  {
    id: 'S15',
    tag: 'REFLECT',
    icon: '✨',
    title: 'Refleksi misi 3',
    say: 'Sekarang, refleksikan pemahamanmu! Jawablah pertanyaan berikut dengan singkat.',
    ins: 'Tulis jawabanmu dengan kata-katamu sendiri.',
    hint: 'Ketik jawabanmu',
  },
] as const;

const GATE_ITEMS = [
  { id: 'S11', text: 'Menemukan pola hubungan pecahan-desimal' },
  { id: 'S13', text: 'Mengonversi pecahan ke desimal dengan alasan' },
  { id: 'S14', text: 'Menyimpulkan bahwa konversi mengubah bentuk, bukan nilai' },
] as const;

function parseDec(raw: string): number {
  return parseFloat(String(raw).trim().replace(',', '.'));
}

export function E03M03Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
  onNextMission,
}: E03M03MissionProps) {
  const { play } = useGameAudio();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [passed, setPassed] = useState<Set<string>>(() => new Set());
  const [mode, setMode] = useState<'check' | 'next'>('check');
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // S11
  const [s11Choice, setS11Choice] = useState('');
  // S12
  const [s12Mul, setS12Mul] = useState('');
  const [s12Num, setS12Num] = useState('');
  const [s12Dec, setS12Dec] = useState('');
  // S13
  const [s13Strat, setS13Strat] = useState('');
  const [s13Res, setS13Res] = useState('');
  // S14
  const [s14Eighth, setS14Eighth] = useState('');
  const [s14Pattern, setS14Pattern] = useState('');
  // S15
  const [r1, setR1] = useState('');
  const [r2, setR2] = useState('');
  const [r3, setR3] = useState('');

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
          `Menyelesaikan Perpustakaan Pola (pola penyebut 10 & 100, konversi 3/4 = 75/100 = 0,75, strategi konversi 3/5 = 0,6, penyelidikan 1/8 = 0,125, dan refleksi).`,
          [
            'Menemukan pola hubungan penyebut 10, 100, 1000 dengan letak koma desimal',
            'Memilih dan menjelaskan strategi konversi pecahan ke desimal',
          ],
        );
      }
      return;
    }

    setTries((t) => t + 1);

    if (sceneIndex === 0) {
      if (s11Choice === 'a') {
        passCurrentScene(
          'Bagus! Jika penyebut 10, desimal memiliki satu angka di belakang koma. Jika penyebut 100, memiliki dua angka.',
        );
      } else if (s11Choice) {
        recordFail(
          'Hitung angka di belakang koma: 0,1 punya satu angka, sedangkan 0,17 punya dua angka. Bandingkan dengan penyebutnya.',
          [s11Choice],
        );
      } else {
        recordFail('Pilih satu kesimpulan dulu, ya.', []);
      }
      return;
    }

    if (sceneIndex === 1) {
      const mul = parseDec(s12Mul);
      const num = parseDec(s12Num);
      const dec = parseDec(s12Dec);

      if (mul === 25 && num === 75 && dec === 0.75) {
        passCurrentScene(
          'Tepat! 3/4 = 75/100 = 0,75. Pembilang dan penyebut sama-sama dikali 25, nilainya tetap sama.',
        );
      } else if (mul !== 25) {
        recordFail('Penyebut 4 harus dikali berapa agar menjadi 100?', [], [
          { label: 'Pengali', value: s12Mul || '-' },
          { label: 'Pembilang baru', value: s12Num || '-' },
          { label: 'Desimal', value: s12Dec || '-' },
        ]);
      } else if (num !== 75) {
        recordFail('Pembilang ikut dikali bilangan yang sama: 3 × 25 = ?', [], [
          { label: 'Pengali', value: s12Mul },
          { label: 'Pembilang baru', value: s12Num || '-' },
          { label: 'Desimal', value: s12Dec || '-' },
        ]);
      } else {
        recordFail(
          '75/100 berarti 75 dari 100 bagian. Tulis sebagai desimal dengan dua angka di belakang koma.',
          [],
          [
            { label: 'Pengali', value: s12Mul },
            { label: 'Pembilang baru', value: s12Num },
            { label: 'Desimal', value: s12Dec || '-' },
          ],
        );
      }
      return;
    }

    if (sceneIndex === 2) {
      if (!s13Strat) {
        recordFail('Pilih satu strategi dulu, ya.', []);
        return;
      }
      const hints: Record<string, string> = {
        a: 'Ubah penyebut 5 menjadi 10: 3/5 = ?/10.',
        b: 'Hitung 3 ÷ 5. Hasilnya kurang dari 1.',
        c: 'Pada model 10 bagian, berapa bagian yang diarsir untuk 3/5?',
      };
      const wins: Record<string, string> = {
        a: '3/5 = 6/10 = 0,6.',
        b: '3 ÷ 5 = 0,6.',
        c: '6 dari 10 bagian diarsir = 0,6.',
      };
      if (parseDec(s13Res) === 0.6) {
        passCurrentScene(
          `Strategi yang bagus! ${wins[s13Strat]} Semua strategi memberi nilai yang sama.`,
        );
      } else {
        recordFail(hints[s13Strat], [s13Strat], [{ label: 'Hasil 3/5', value: s13Res || '-' }]);
      }
      return;
    }

    if (sceneIndex === 3) {
      const eighth = parseDec(s14Eighth);
      if (eighth === 0.125 && s14Pattern === 'a') {
        passCurrentScene(
          'Tepat! Semua pecahan dapat menjadi desimal, tetapi banyak angka di belakang koma bisa berbeda. Semakin besar penyebut, nilainya semakin kecil.',
        );
      } else if (eighth !== 0.125) {
        recordFail(
          'Untuk 1/8, bagi 1 dengan 8 atau ubah ke penyebut 1000: 125/1000 = ?',
          [s14Pattern || '-'],
          [{ label: 'Desimal 1/8', value: s14Eighth || '-' }],
        );
      } else {
        recordFail(
          'Bandingkan 1/2, 1/4, dan 1/8: nilainya makin besar atau makin kecil?',
          [s14Pattern || '-'],
          [{ label: 'Desimal 1/8', value: s14Eighth }],
        );
      }
      return;
    }

    if ([r1, r2, r3].some((v) => v.trim().length < 10)) {
      recordFail('Ceritakan sedikit lebih panjang, ya. Tidak ada jawaban yang salah!', [], [
        { label: 'Pecahan menjadi desimal', value: r1.trim() || '-' },
        { label: 'Strategi membantu', value: r2.trim() || '-' },
        { label: 'Hal baru ditemukan', value: r3.trim() || '-' },
      ]);
    } else {
      passCurrentScene(
        'Refleksi yang sangat baik! Kini kamu memahami hubungan pecahan dan desimal serta bisa memilih strategi konversi yang tepat.',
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
    setS11Choice('');
    setS12Mul('');
    setS12Num('');
    setS12Dec('');
    setS13Strat('');
    setS13Res('');
    setS14Eighth('');
    setS14Pattern('');
    setR1('');
    setR2('');
    setR3('');
  };

  const renderStage = () => {
    if (finished) {
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-teal-200 bg-gradient-to-b from-teal-50 to-white p-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-500 text-3xl text-white shadow-md">
            📚
          </div>
          <h3 className="font-display text-2xl font-extrabold text-slate-900">Misi 3 Selesai!</h3>
          <p className="max-w-md text-sm text-slate-700">
            Kamu menemukan pola dan strategi konversi pecahan ke desimal.
          </p>
          <div className="rounded-2xl border border-teal-200 bg-white px-5 py-2.5 font-display text-lg font-extrabold text-teal-800">
            Skor: {score} / 100
          </div>
        </div>
      );
    }

    if (sceneIndex === 0) {
      const pairs = [
        [1, 10, '0,1'],
        [3, 10, '0,3'],
        [17, 100, '0,17'],
        [45, 100, '0,45'],
      ] as const;
      const options = [
        ['a', 'A. Penyebut 10 → satu angka di belakang koma; penyebut 100 → dua angka.'],
        ['b', 'B. Penyebut 10 → dua angka di belakang koma.'],
        ['c', 'C. Penyebut tidak memengaruhi letak koma.'],
      ] as const;

      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-teal-200 bg-amber-50/50 p-4 sm:p-6">
          <p className="text-center font-display text-sm font-extrabold text-slate-800 sm:text-base">
            Amati pasangan berikut! Pola apa yang kamu temukan?
          </p>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {pairs.map(([n, d, dec]) => (
              <div
                key={`${n}-${d}`}
                className="flex items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-white p-3 shadow-xs"
              >
                <StackedFrac n={n} d={d} size="sm" />
                <span className="font-bold text-slate-400">=</span>
                <span className="font-display text-lg font-extrabold text-teal-900">{dec}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            {options.map(([k, label]) => {
              const picked = s11Choice === k;
              return (
                <button
                  key={k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS11Choice(k);
                    setFeedback(null);
                  }}
                  className={`min-h-[52px] rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition-all ${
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
        </div>
      );
    }

    if (sceneIndex === 1) {
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-teal-200 bg-amber-50/50 p-4 sm:p-6">
          <p className="font-display text-sm font-extrabold text-slate-800 sm:text-base">
            Lengkapi konversi berikut!
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-amber-200 bg-white p-4 shadow-xs sm:p-6">
            <StackedFrac n={3} d={4} size="lg" />
            <span className="font-display text-lg font-extrabold text-slate-600">×</span>
            <input
              type="text"
              inputMode="decimal"
              disabled={mode === 'next'}
              value={s12Mul}
              onChange={(e) => {
                setS12Mul(e.target.value);
                setFeedback(null);
              }}
              placeholder="?"
              aria-label="Bilangan pengali"
              className="h-12 w-16 rounded-xl border-2 border-slate-200 bg-slate-50 text-center font-display text-lg font-extrabold text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
            />
            <span className="font-display text-lg font-extrabold text-slate-600">=</span>
            <div className="inline-flex flex-col items-center">
              <input
                type="text"
                inputMode="decimal"
                disabled={mode === 'next'}
                value={s12Num}
                onChange={(e) => {
                  setS12Num(e.target.value);
                  setFeedback(null);
                }}
                placeholder="?"
                aria-label="Pembilang baru per 100"
                className="h-11 w-16 rounded-xl border-2 border-slate-200 bg-slate-50 text-center font-display text-lg font-extrabold text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
              />
              <span className="mt-1 w-full border-t-2 border-slate-800 pt-1 text-center font-display text-lg font-extrabold text-slate-900">
                100
              </span>
            </div>
            <span className="font-display text-lg font-extrabold text-slate-600">=</span>
            <input
              type="text"
              inputMode="decimal"
              disabled={mode === 'next'}
              value={s12Dec}
              onChange={(e) => {
                setS12Dec(e.target.value);
                setFeedback(null);
              }}
              placeholder="0,__"
              aria-label="Hasil desimal"
              className="h-12 w-24 rounded-xl border-2 border-slate-200 bg-slate-50 text-center font-display text-lg font-extrabold text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      );
    }

    if (sceneIndex === 2) {
      const strategies = [
        ['a', 'A. Gunakan pecahan ekuivalen (penyebut 10)'],
        ['b', 'B. Gunakan pembagian (3 ÷ 5)'],
        ['c', 'C. Gunakan model visual (10 bagian)'],
      ] as const;

      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-teal-200 bg-amber-50/50 p-4 sm:p-6">
          <p className="text-center font-display text-sm font-extrabold text-slate-800 sm:text-base">
            Ubah 3/5 menjadi desimal. Pilih strateginya!
          </p>

          <div className="flex flex-col gap-2">
            {strategies.map(([k, label]) => {
              const picked = s13Strat === k;
              return (
                <button
                  key={k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS13Strat(k);
                    setFeedback(null);
                  }}
                  className={`min-h-[50px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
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

          <div className="flex items-center justify-center gap-3 rounded-2xl border border-amber-200 bg-white p-4 shadow-xs">
            <StackedFrac n={3} d={5} size="lg" />
            <span className="font-display text-xl font-extrabold text-slate-600">=</span>
            <input
              type="text"
              inputMode="decimal"
              disabled={mode === 'next'}
              value={s13Res}
              onChange={(e) => {
                setS13Res(e.target.value);
                setFeedback(null);
              }}
              placeholder="0,_"
              aria-label="Hasil desimal 3/5"
              className="h-12 w-24 rounded-xl border-2 border-slate-200 bg-slate-50 text-center font-display text-xl font-extrabold text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      );
    }

    if (sceneIndex === 3) {
      const patterns = [
        ['a', 'A. Semakin besar penyebut (pembilang tetap 1), nilainya semakin kecil.'],
        ['b', 'B. Semakin besar penyebut, nilainya semakin besar.'],
        ['c', 'C. Penyebut tidak memengaruhi nilai.'],
      ] as const;

      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-teal-200 bg-amber-50/50 p-4 sm:p-6">
          <div className="overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-xs">
            <table className="w-full text-center text-sm">
              <thead className="bg-amber-50 text-xs font-extrabold text-amber-900 uppercase">
                <tr>
                  <th className="px-4 py-2.5">Pecahan</th>
                  <th className="px-4 py-2.5">Desimal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-display text-base font-extrabold text-slate-900">
                <tr>
                  <td className="px-4 py-2.5">
                    <StackedFrac n={1} d={2} size="sm" />
                  </td>
                  <td className="px-4 py-2.5">0,5</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">
                    <StackedFrac n={1} d={4} size="sm" />
                  </td>
                  <td className="px-4 py-2.5">0,25</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">
                    <StackedFrac n={1} d={8} size="sm" />
                  </td>
                  <td className="px-4 py-2.5">
                    <input
                      type="text"
                      inputMode="decimal"
                      disabled={mode === 'next'}
                      value={s14Eighth}
                      onChange={(e) => {
                        setS14Eighth(e.target.value);
                        setFeedback(null);
                      }}
                      placeholder="?"
                      aria-label="Desimal untuk 1/8"
                      className="h-10 w-24 rounded-xl border-2 border-slate-200 bg-slate-50 text-center font-display text-base font-extrabold text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-2">
            {patterns.map(([k, label]) => {
              const picked = s14Pattern === k;
              return (
                <button
                  key={k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS14Pattern(k);
                    setFeedback(null);
                  }}
                  className={`min-h-[50px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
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
        </div>
      );
    }

    // S15
    return (
      <div className="flex flex-col gap-3 rounded-2xl border border-teal-200 bg-amber-50/50 p-4 sm:p-6">
        <p className="font-display text-sm font-extrabold text-slate-800 sm:text-base">
          Mari refleksikan temuanmu!
        </p>
        <textarea
          rows={2}
          disabled={mode === 'next'}
          value={r1}
          onChange={(e) => {
            setR1(e.target.value);
            setFeedback(null);
          }}
          placeholder="1. Apa yang terjadi ketika pecahan diubah menjadi desimal?"
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
        />
        <textarea
          rows={2}
          disabled={mode === 'next'}
          value={r2}
          onChange={(e) => {
            setR2(e.target.value);
            setFeedback(null);
          }}
          placeholder="2. Strategi mana yang lebih membantumu? Mengapa?"
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
        />
        <textarea
          rows={2}
          disabled={mode === 'next'}
          value={r3}
          onChange={(e) => {
            setR3(e.target.value);
            setFeedback(null);
          }}
          placeholder="3. Apa hal baru yang kamu temukan pada Misi 3?"
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
        />
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE 3 • MISI 3"
      missionTitle="Perpustakaan Pola"
      missionSubtitle="Menemukan pola hubungan pecahan dan desimal, serta menyusun alasan konversi (bukan sekadar prosedur)."
      stageLabel={scene.tag}
      stageTip={scene.hint}
      stageFooter="📚 Konversi mengubah bentuk penulisan, bukan nilai kuantitasnya"
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1} dari ${SCENES.length}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      sceneIcon={scene.icon}
      kicker={`SKOR SAAT INI: ${score} / 100`}
      title={finished ? 'Misi 3 Selesai!' : scene.title}
      description={finished ? 'Hebat! Pola konversi kini kamu kuasai.' : scene.ins}
      feedback={feedback}
      actionLabel={
        finished
          ? onNextMission
            ? 'Lanjut ke Misi 4: Pasar Kuantitas'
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
            <NpcDialogCard avatar="📚" speaker="Pustakawan" text={scene.say} />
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
