import { useState } from 'react';
import { BookOpen } from 'lucide-react';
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
    title: 'Membaca rak pola',
    say: 'Apa hubungan penyebut 10 atau 100 dengan letak koma desimal?',
    ins: 'Amati pasangan, lalu pilih kesimpulan yang tepat.',
    hint: 'Amati polanya',
  },
  {
    id: 'S12',
    tag: 'CONVERT',
    title: 'Dari pecahan ke desimal',
    say: 'Ubah 3/4 menjadi pecahan berpenyebut 100, lalu tulis desimalnya.',
    ins: 'Isi pengali, pembilang baru, dan desimalnya.',
    hint: 'Isi titik-titiknya',
  },
  {
    id: 'S13',
    tag: 'STRATEGIZE',
    title: 'Memilih strategi',
    say: 'Pilih satu strategi untuk mengubah 3/5 ke desimal, lalu tulis hasilnya!',
    ins: 'Pilih satu strategi, lalu tulis hasil desimalnya.',
    hint: 'Pilih strategi',
  },
  {
    id: 'S14',
    tag: 'INVESTIGATE',
    title: 'Menyelidiki pola desimal',
    say: 'Amati hasil konversi pecahan. Pola apa yang kamu temukan?',
    ins: 'Lengkapi tabel, lalu pilih pola yang kamu simpulkan.',
    hint: 'Isi tabel & pilih pola',
  },
  {
    id: 'S15',
    tag: 'REFLECT',
    title: 'Refleksi misi 3',
    say: 'Jawablah ketiga pertanyaan refleksi berikut dengan singkat.',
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
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-teal-200 bg-gradient-to-b from-teal-50 to-white p-4 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500 text-white shadow-md">
            <BookOpen className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="font-display text-xl font-extrabold text-slate-900">Misi 3 Selesai!</h3>
          <p className="max-w-md text-xs text-slate-700 sm:text-sm">
            Kamu menemukan pola dan strategi konversi pecahan ke desimal.
          </p>
          <div className="rounded-xl border border-teal-200 bg-white px-4 py-1.5 font-display text-base font-extrabold text-teal-800">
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
        ['a', 'A. Penyebut 10 -> 1 angka di belakang koma; 100 -> 2 angka.'],
        ['b', 'B. Penyebut 10 -> 2 angka di belakang koma.'],
        ['c', 'C. Penyebut tidak memengaruhi letak koma.'],
      ] as const;

      return (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-teal-200 bg-amber-50/50 p-3 sm:p-4">
          <div className="grid grid-cols-4 gap-2">
            {pairs.map(([n, d, dec]) => (
              <div
                key={`${n}-${d}`}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-white p-2 shadow-xs"
              >
                <StackedFrac n={n} d={d} size="sm" />
                <span className="font-bold text-slate-400">=</span>
                <span className="font-display text-sm font-extrabold text-teal-900 sm:text-base">{dec}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-1.5">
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
                  className={`min-h-[38px] rounded-xl border-2 px-3 py-1.5 text-left text-xs font-bold transition-all sm:text-sm ${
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
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-teal-200 bg-amber-50/50 p-3 sm:p-4">
          <p className="font-display text-xs font-extrabold text-slate-800 sm:text-sm">
            Lengkapi konversi berikut!
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-xl border border-amber-200 bg-white p-3 shadow-xs sm:p-4">
            <StackedFrac n={3} d={4} size="md" />
            <span className="font-display text-base font-extrabold text-slate-600">×</span>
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
              className="h-10 w-14 rounded-xl border-2 border-slate-200 bg-slate-50 text-center font-display text-base font-extrabold text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
            />
            <span className="font-display text-base font-extrabold text-slate-600">=</span>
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
                className="h-9 w-14 rounded-xl border-2 border-slate-200 bg-slate-50 text-center font-display text-base font-extrabold text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
              />
              <span className="mt-1 w-full border-t-2 border-slate-800 pt-0.5 text-center font-display text-sm font-extrabold text-slate-900">
                100
              </span>
            </div>
            <span className="font-display text-base font-extrabold text-slate-600">=</span>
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
              className="h-10 w-20 rounded-xl border-2 border-slate-200 bg-slate-50 text-center font-display text-base font-extrabold text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      );
    }

    if (sceneIndex === 2) {
      const strategies = [
        ['a', 'A. Pecahan ekuivalen (penyebut 10)'],
        ['b', 'B. Pembagian (3 ÷ 5)'],
        ['c', 'C. Model visual (10 bagian)'],
      ] as const;

      return (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-teal-200 bg-amber-50/50 p-3 sm:p-4">
          <div className="flex flex-col gap-1.5">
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
                  className={`min-h-[38px] rounded-xl border-2 px-3 py-1.5 text-left text-xs font-bold transition-all sm:text-sm ${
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

          <div className="flex items-center justify-center gap-3 rounded-xl border border-amber-200 bg-white p-2.5 shadow-xs">
            <StackedFrac n={3} d={5} size="sm" />
            <span className="font-display text-lg font-extrabold text-slate-600">=</span>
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
              className="h-10 w-20 rounded-xl border-2 border-slate-200 bg-slate-50 text-center font-display text-lg font-extrabold text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      );
    }

    if (sceneIndex === 3) {
      const patterns = [
        ['a', 'A. Makin besar penyebut (pembilang 1), nilainya makin kecil.'],
        ['b', 'B. Makin besar penyebut, nilainya makin besar.'],
        ['c', 'C. Penyebut tidak memengaruhi nilai.'],
      ] as const;

      return (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-teal-200 bg-amber-50/50 p-3 sm:p-4">
          <div className="overflow-hidden rounded-xl border border-amber-200 bg-white shadow-xs">
            <table className="w-full text-center text-xs sm:text-sm">
              <thead className="bg-amber-50 text-[11px] font-extrabold text-amber-900 uppercase">
                <tr>
                  <th className="px-3 py-1.5">Pecahan</th>
                  <th className="px-3 py-1.5">Desimal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-display text-sm font-extrabold text-slate-900">
                <tr>
                  <td className="px-3 py-1">
                    <StackedFrac n={1} d={2} size="sm" />
                  </td>
                  <td className="px-3 py-1">0,5</td>
                </tr>
                <tr>
                  <td className="px-3 py-1">
                    <StackedFrac n={1} d={4} size="sm" />
                  </td>
                  <td className="px-3 py-1">0,25</td>
                </tr>
                <tr>
                  <td className="px-3 py-1">
                    <StackedFrac n={1} d={8} size="sm" />
                  </td>
                  <td className="px-3 py-1">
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
                      className="h-8 w-20 rounded-lg border-2 border-slate-200 bg-slate-50 text-center font-display text-sm font-extrabold text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-1.5">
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
                  className={`min-h-[34px] rounded-xl border-2 px-3 py-1 text-left text-xs font-bold transition-all ${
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
      <div className="flex flex-col gap-2 rounded-2xl border border-teal-200 bg-amber-50/50 p-3 sm:p-4">
        <p className="font-display text-xs font-extrabold text-slate-800 sm:text-sm">
          Mari refleksikan temuanmu!
        </p>
        <input
          type="text"
          disabled={mode === 'next'}
          value={r1}
          onChange={(e) => {
            setR1(e.target.value);
            setFeedback(null);
          }}
          placeholder="1. Apa yang terjadi ketika pecahan diubah menjadi desimal?"
          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-teal-500 focus:outline-none sm:text-sm"
        />
        <input
          type="text"
          disabled={mode === 'next'}
          value={r2}
          onChange={(e) => {
            setR2(e.target.value);
            setFeedback(null);
          }}
          placeholder="2. Strategi mana yang lebih membantumu? Mengapa?"
          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-teal-500 focus:outline-none sm:text-sm"
        />
        <input
          type="text"
          disabled={mode === 'next'}
          value={r3}
          onChange={(e) => {
            setR3(e.target.value);
            setFeedback(null);
          }}
          placeholder="3. Apa hal baru yang kamu temukan pada Misi 3?"
          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-teal-500 focus:outline-none sm:text-sm"
        />
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE 3 • MISI 3"
      missionTitle="Perpustakaan Pola"
      stageLabel={scene.tag}
      stageTip={scene.hint}
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1} dari ${SCENES.length}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      kicker={`SKOR: ${score} / 100`}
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
      stageContent={renderStage()}
      panelExtras={
        <div className="flex flex-col gap-2">
          {!finished && (
            <NpcDialogCard speaker="Pustakawan" text={scene.say} />
          )}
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
