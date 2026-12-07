import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import {
  DidacticalGatePanel,
  NpcDialogCard,
  StackedFrac,
  VisualBarModel,
} from '../e3/FractionVisuals';

interface E05M03MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
  onNextMission?: () => void;
}

const SCENES = [
  {
    id: 'E5-S11',
    tag: 'STRATEGIES',
    speaker: 'Penjaga Galeri',
    avatar: '🖼️',
    icon: '🔍',
    title: 'Dua strategi, satu masalah',
    say: 'Perhatikan dua strategi berikut untuk menyelesaikan masalah yang sama. Apakah salah satu strategi otomatis lebih benar? Jelaskan pendapatmu!',
    ins: 'Pilih pendapatmu, lalu pilih alasannya.',
    hint: 'Bandingkan A dan B',
  },
  {
    id: 'E5-S12',
    tag: 'COMPARE',
    speaker: 'Penjaga Galeri',
    avatar: '🖼️',
    icon: '📊',
    title: 'Bandingkan strategi',
    say: 'Bandingkan kedua strategi tersebut menggunakan kriteria berikut!',
    ins: 'Ketuk sel untuk memberi ✓ pada kriteria yang terpenuhi, lalu pilih kesimpulan.',
    hint: 'Isi tabel (✓/○)',
  },
  {
    id: 'E5-S13',
    tag: 'DETECT',
    speaker: 'Penjaga Galeri',
    avatar: '🖼️',
    icon: '🕵️',
    title: 'Temukan kesalahan nalar',
    say: 'Perhatikan alasan berikut! Apakah ada kesalahan? Di mana letaknya? Perbaiki alasannya!',
    ins: 'Untuk tiap alasan, pilih perbaikan yang tepat.',
    hint: 'Cari kesalahan',
  },
  {
    id: 'E5-S14',
    tag: 'DEFEND',
    speaker: 'Penjaga Galeri',
    avatar: '🖼️',
    icon: '🛡️',
    title: 'Pilih dan pertahankan strategi',
    say: 'Selesaikan masalah berikut dengan strategi pilihanmu, lalu jelaskan mengapa strategi itu tepat!',
    ins: 'Pilih strategi, tulis hasilnya, dan pilih alasannya.',
    hint: 'Strategi, hasil, alasan',
  },
  {
    id: 'E5-S15',
    tag: 'REFLECT',
    speaker: 'Sage Penalaran',
    avatar: '🧙',
    icon: '✨',
    title: 'Refleksi misi 3',
    say: 'Mari refleksikan pengalamanmu di Misi 3!',
    ins: 'Tulis jawabanmu dengan kata-katamu sendiri.',
    hint: 'Ketik jawabanmu',
  },
] as const;

const GATE_ITEMS = [
  { id: 'E5-S12', text: 'Membandingkan minimal dua strategi' },
  { id: 'E5-S13', text: 'Mengidentifikasi kesalahan alasan' },
  { id: 'E5-S14', text: 'Memilih strategi dengan alasan yang tepat' },
] as const;

const S12_CRITERIA = [
  { label: 'Kebenaran', expected: [true, true] as const },
  { label: 'Kejelasan alasan', expected: [true, false] as const },
  { label: 'Efisiensi', expected: [false, true] as const },
  { label: 'Cocok untuk konteks', expected: [true, true] as const },
] as const;

const parseFlexNumber = (raw: string): number => {
  const s = raw.trim().replace(',', '.');
  if (!s) return Number.NaN;
  const mixed = s.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) {
    const d = Number(mixed[3]);
    return d === 0 ? Number.NaN : Number(mixed[1]) + Number(mixed[2]) / d;
  }
  if (s.includes('/')) {
    const [aStr, bStr] = s.split('/');
    const a = Number(aStr);
    const b = Number(bStr);
    return b === 0 ? Number.NaN : a / b;
  }
  return Number.parseFloat(s);
};

export function E05M03Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
  onNextMission,
}: E05M03MissionProps) {
  const { play } = useGameAudio();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [passed, setPassed] = useState<Set<string>>(() => new Set());
  const [mode, setMode] = useState<'check' | 'next'>('check');
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // S11
  const [s11Q, setS11Q] = useState('');
  const [s11W, setS11W] = useState('');

  // S12
  const [s12Matrix, setS12Matrix] = useState<Array<[boolean, boolean]>>(() =>
    S12_CRITERIA.map(() => [false, false]),
  );
  const [s12Q, setS12Q] = useState('');

  // S13
  const [s13A, setS13A] = useState('');
  const [s13B, setS13B] = useState('');

  // S14
  const [s14Strat, setS14Strat] = useState('');
  const [s14Res, setS14Res] = useState('');
  const [s14Why, setS14Why] = useState('');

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
          `Galeri Strategi selesai dengan skor ${score}/100. Siswa membandingkan model pengukuran vs algoritma, mengevaluasi kriteria strategi, memperbaiki kesalahan nalar nilai tempat & pembagian, dan mempertahankan strategi untuk ⅔ + 0,5 = 7/6.`,
          [
            'Membandingkan kekuatan kejelasan makna dan efisiensi dua strategi',
            'Mendeteksi dan memperbaiki kesalahan nalar desimal dan pembagian',
            'Memilih serta mempertahankan strategi penjumlahan ⅔ + 0,5 = 7/6',
          ],
        );
      }
      return;
    }

    setTries((prev) => prev + 1);

    if (scene.id === 'E5-S11') {
      if (!s11Q || !s11W) {
        recordFail('Pilih pendapat dan alasannya dulu, ya.', [s11Q || '-', s11W || '-']);
        return;
      }
      if (s11Q !== 'a') {
        recordFail(
          'Perhatikan hasil kedua strategi. Apakah ada yang menghasilkan jawaban berbeda?',
          [s11Q],
        );
        return;
      }
      if (s11W !== 'a') {
        recordFail(
          'Pendapatmu tepat, tetapi alasannya perlu mengacu pada hasil dan alasan matematika tiap strategi.',
          [s11Q, s11W],
        );
        return;
      }
      passScene(
        'Tepat! Dua strategi yang berbeda bisa sama-sama benar. Model menjelaskan maknanya, algoritma memberi cara cepat.',
      );
      return;
    }

    if (scene.id === 'E5-S12') {
      const bad = S12_CRITERIA.filter(
        (c, idx) => s12Matrix[idx][0] !== c.expected[0] || s12Matrix[idx][1] !== c.expected[1],
      ).map((c) => c.label);
      const fields = S12_CRITERIA.map((c, idx) => ({
        label: c.label,
        value: `A:${s12Matrix[idx][0] ? '✓' : '○'} | B:${s12Matrix[idx][1] ? '✓' : '○'}`,
      }));
      if (bad.length > 0) {
        recordFail(
          `Periksa kriteria: ${bad.join(', ')}. Tidak harus semua kriteria sama kuat: model menjelaskan makna, algoritma lebih cepat.`,
          bad,
          fields,
        );
        return;
      }
      if (!s12Q) {
        recordFail('Pilih kesimpulan singkatnya dulu, ya.', [], fields);
        return;
      }
      if (s12Q === 'a') {
        passScene(
          'Tepat! Strategi A kuat pada kejelasan alasan, strategi B kuat pada efisiensi. Pilihan bergantung pada tujuan.',
        );
      } else {
        recordFail(
          'Kata "selalu" terlalu kuat. Lihat lagi tabelmu: apakah satu strategi unggul di semua kriteria?',
          [s12Q],
          fields,
        );
      }
      return;
    }

    if (scene.id === 'E5-S13') {
      if (!s13A || !s13B) {
        recordFail('Pilih perbaikan untuk kedua alasan dulu, ya.', [s13A || '-', s13B || '-']);
        return;
      }
      if (s13A === 'z' || s13B === 'y') {
        recordFail(
          'Coba periksa dengan contoh: ada kesalahan nalar pada alasan itu.',
          [s13A, s13B],
        );
        return;
      }
      if (s13A !== 'x') {
        recordFail(
          'Alasan A membandingkan angka tanpa memperhatikan nilai tempat. Samakan jumlah angka di belakang koma.',
          [s13A],
        );
        return;
      }
      if (s13B !== 'x') {
        recordFail(
          'Alasan B terlalu umum. Coba hitung 3 ÷ ½. Apakah hasilnya lebih kecil dari 3?',
          [s13B],
        );
        return;
      }
      passScene(
        'Tepat! Kamu menemukan kesalahan nalar dan memperbaikinya: nilai tempat pada desimal, dan pembagian oleh pecahan kurang dari 1.',
      );
      return;
    }

    if (scene.id === 'E5-S14') {
      const parsed = parseFlexNumber(s14Res);
      const fields = [
        { label: 'Strategi', value: s14Strat || '-' },
        { label: 'Hasil', value: s14Res || '-' },
        { label: 'Alasan', value: s14Why || '-' },
      ];
      if (!s14Strat || !s14Why) {
        recordFail('Pilih strategi dan alasannya dulu, ya.', [], fields);
        return;
      }
      if (Number.isNaN(parsed) || Math.abs(parsed - 7 / 6) >= 0.011) {
        recordFail(
          'Samakan bentuknya dulu: ⅔ = 4/6 dan 0,5 = 3/6. Berapa jumlahnya?',
          [s14Strat],
          fields,
        );
        return;
      }
      if (s14Why !== 'a') {
        recordFail(
          'Alasan memilih strategi perlu tentang kecocokannya dengan masalah, bukan kebiasaan atau tampilan.',
          [s14Strat, s14Why],
          fields,
        );
        return;
      }
      passScene(
        'Bagus! ⅔ + 0,5 = 4/6 + 3/6 = 7/6 ≈ 1,17. Kamu memilih strategi dengan alasan yang tepat.',
      );
      return;
    }

    if (scene.id === 'E5-S15') {
      const texts = [r1.trim(), r2.trim(), r3.trim()];
      const fields = [
        { label: 'Jawaban 1', value: texts[0] || '(kosong)' },
        { label: 'Jawaban 2', value: texts[1] || '(kosong)' },
        { label: 'Jawaban 3', value: texts[2] || '(kosong)' },
      ];
      if (texts.some((t) => t.length < 10)) {
        recordFail(
          'Tulis tiap jawaban sedikit lebih panjang, ya. Tidak ada jawaban yang salah!',
          [],
          fields,
        );
        return;
      }
      if (/strategi|benar|alasan|kriteria|konteks|efisien|jelas|tujuan/i.test(texts.join(' '))) {
        passScene(
          'Refleksi yang sangat baik! Strategi yang berbeda bisa sama-sama benar; yang penting kita menimbang kriteria dan tujuannya.',
        );
      } else {
        recordFail(
          'Coba gunakan kata seperti "strategi", "alasan", "kriteria", atau "tujuan" dalam jawabanmu.',
          [],
          fields,
        );
      }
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
    setS11Q('');
    setS11W('');
    setS12Matrix(S12_CRITERIA.map(() => [false, false]));
    setS12Q('');
    setS13A('');
    setS13B('');
    setS14Strat('');
    setS14Res('');
    setS14Why('');
    setR1('');
    setR2('');
    setR3('');
  };

  const renderStage = () => {
    if (finished) {
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-amber-50 p-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-3xl shadow-xs">
            🖼️
          </div>
          <h3 className="font-display text-2xl font-extrabold text-slate-900">Misi 3 Selesai!</h3>
          <p className="max-w-lg text-sm leading-relaxed text-slate-700">
            Kamu membandingkan strategi, mengevaluasi kelebihannya, menemukan kesalahan nalar, dan
            mempertahankan strategi pilihanmu.
          </p>
          <p className="text-sm font-extrabold text-orange-800">🔎 Strategy Lens diperoleh!</p>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-orange-300 bg-white px-5 py-2.5 text-base font-extrabold text-orange-800 shadow-xs">
            <Sparkles className="h-4 w-4 text-orange-600" aria-hidden="true" />
            <span>Skor: {score} / 100</span>
          </div>
        </div>
      );
    }

    if (scene.id === 'E5-S11') {
      return (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-orange-200 bg-orange-50/75 px-4 py-3 text-sm font-bold text-orange-950">
            <span>Masalah:</span>
            <StackedFrac n={3} d={4} size="sm" />
            <span>÷</span>
            <StackedFrac n={1} d={8} size="sm" />
            <span>= ?</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-slate-50/90 p-3.5">
              <p className="text-sm font-extrabold text-slate-900">
                Strategi A (Model Pengukuran)
              </p>
              <VisualBarModel n={6} d={8} accentClass="bg-orange-500 border-orange-600" />
              <p className="text-xs font-semibold text-slate-700">
                Ada 6 bagian ukuran ⅛ dalam ¾, hasilnya 6.
              </p>
            </div>

            <div className="flex flex-col gap-1 rounded-2xl border border-slate-200 bg-slate-50/90 p-3.5 text-xs font-semibold text-slate-700 sm:text-sm">
              <p className="text-sm font-extrabold text-slate-900">Strategi B (Algoritma)</p>
              <p>¾ ÷ ⅛ = ¾ × 8/1</p>
              <p>= 24/4 = 6</p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {[
              { k: 'a', label: 'Kedua strategi benar, tetapi cara berpikirnya berbeda.' },
              { k: 'b', label: 'Strategi B pasti lebih benar karena memakai rumus.' },
              { k: 'c', label: 'Strategi A pasti lebih benar karena memakai gambar.' },
            ].map((item) => (
              <button
                key={item.k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS11Q(item.k);
                  setFeedback(null);
                }}
                className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
                  s11Q === item.k
                    ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">Alasan</p>
            {[
              {
                k: 'a',
                label: 'Keduanya menghasilkan 6 dan masing-masing punya alasan matematika yang jelas.',
              },
              { k: 'b', label: 'Karena yang memakai rumus selalu benar.' },
            ].map((item) => (
              <button
                key={item.k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS11W(item.k);
                  setFeedback(null);
                }}
                className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
                  s11W === item.k
                    ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (scene.id === 'E5-S12') {
      return (
        <div className="flex flex-col gap-4">
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full border-collapse text-center text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-extrabold tracking-wide text-slate-600 uppercase">
                  <th className="px-3 py-3 text-left">Kriteria</th>
                  <th className="px-3 py-3">A (Model)</th>
                  <th className="px-3 py-3">B (Algoritma)</th>
                </tr>
              </thead>
              <tbody>
                {S12_CRITERIA.map((crit, rIdx) => (
                  <tr key={crit.label} className="border-b border-slate-100 last:border-b-0">
                    <td className="px-3 py-2.5 text-left font-bold text-slate-800">{crit.label}</td>
                    {[0, 1].map((cIdx) => {
                      const on = s12Matrix[rIdx][cIdx];
                      return (
                        <td key={cIdx} className="px-3 py-2">
                          <button
                            type="button"
                            disabled={mode === 'next'}
                            aria-label={`${crit.label} strategi ${cIdx === 0 ? 'A' : 'B'}`}
                            onClick={() => {
                              play('click');
                              setFeedback(null);
                              setS12Matrix((prev) =>
                                prev.map((row, i) =>
                                  i === rIdx
                                    ? [cIdx === 0 ? !row[0] : row[0], cIdx === 1 ? !row[1] : row[1]]
                                    : row,
                                ),
                              );
                            }}
                            className={`inline-flex h-11 w-14 items-center justify-center rounded-xl border-2 text-lg font-extrabold transition-all ${
                              on
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-xs'
                                : 'border-slate-200 bg-slate-50 text-slate-400 hover:border-orange-300'
                            }`}
                          >
                            {on ? '✓' : '○'}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-2">
            {[
              { k: 'a', label: 'Setiap strategi punya kelebihan; pilihan bergantung pada tujuan.' },
              { k: 'b', label: 'Strategi A selalu lebih baik.' },
              { k: 'c', label: 'Strategi B selalu lebih baik.' },
            ].map((item) => (
              <button
                key={item.k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS12Q(item.k);
                  setFeedback(null);
                }}
                className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
                  s12Q === item.k
                    ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (scene.id === 'E5-S13') {
      return (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <div className="rounded-2xl border border-orange-200 bg-orange-50/75 p-3.5 text-sm text-slate-800">
              <strong>Alasan A:</strong> “0,5 lebih besar daripada 0,35 karena 5 lebih besar daripada
              35.”
            </div>
            {[
              {
                k: 'x',
                label: 'Bandingkan nilai tempat: 0,5 = 0,50, yang lebih besar dari 0,35.',
              },
              { k: 'y', label: 'Karena 5 < 35, jadi 0,5 lebih kecil.' },
              { k: 'z', label: 'Alasan A sudah benar.' },
            ].map((item) => (
              <button
                key={item.k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS13A(item.k);
                  setFeedback(null);
                }}
                className={`min-h-[46px] rounded-2xl border-2 px-4 py-2 text-left text-sm font-bold transition-all ${
                  s13A === item.k
                    ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <div className="rounded-2xl border border-orange-200 bg-orange-50/75 p-3.5 text-sm text-slate-800">
              <strong>Alasan B:</strong> “Pembagian selalu membuat bilangan lebih kecil.”
            </div>
            {[
              {
                k: 'x',
                label:
                  'Pembagian oleh pecahan antara 0 dan 1 membuat hasil lebih besar, mis. 3 ÷ ½ = 6.',
              },
              { k: 'y', label: 'Alasan B sudah benar.' },
              { k: 'z', label: 'Pembagian selalu membuat bilangan sama besar.' },
            ].map((item) => (
              <button
                key={item.k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS13B(item.k);
                  setFeedback(null);
                }}
                className={`min-h-[46px] rounded-2xl border-2 px-4 py-2 text-left text-sm font-bold transition-all ${
                  s13B === item.k
                    ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (scene.id === 'E5-S14') {
      return (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-orange-200 bg-orange-50/75 px-4 py-3 text-sm font-bold text-orange-950">
            <span>Masalah: Hitung dan jelaskan hasil</span>
            <StackedFrac n={2} d={3} size="sm" />
            <span>+ 0,5!</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { k: 'a', label: 'Model area' },
              { k: 'b', label: 'Garis bilangan' },
              { k: 'c', label: 'Desimal (≈ 0,67)' },
              { k: 'd', label: 'Pecahan ekuivalen (⅔ = 4/6)' },
            ].map((item) => (
              <button
                key={item.k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS14Strat(item.k);
                  setFeedback(null);
                }}
                className={`min-h-[48px] rounded-2xl border-2 px-3 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                  s14Strat === item.k
                    ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/90 p-3.5">
            <span className="font-display text-lg font-extrabold text-slate-800">Hasil:</span>
            <input
              type="text"
              inputMode="decimal"
              aria-label="Hasil penjumlahan"
              placeholder="7/6 atau 1,17"
              disabled={mode === 'next'}
              value={s14Res}
              onChange={(e) => {
                setS14Res(e.target.value);
                setFeedback(null);
              }}
              className="h-11 w-40 rounded-xl border-2 border-slate-300 bg-white text-center text-base font-extrabold text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">Alasan</p>
            {[
              {
                k: 'a',
                label:
                  'Strategi ini membuat kedua bilangan berada dalam bentuk yang sama sehingga mudah dijumlahkan.',
              },
              { k: 'b', label: 'Karena hanya strategi ini yang saya kenal.' },
              { k: 'c', label: 'Karena tampilannya bagus.' },
            ].map((item) => (
              <button
                key={item.k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS14Why(item.k);
                  setFeedback(null);
                }}
                className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
                  s14Why === item.k
                    ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-3">
        <div className="rounded-2xl border border-orange-200 bg-orange-50/75 px-4 py-3 text-sm font-bold text-orange-950">
          Mari refleksikan pengalamanmu!
        </div>

        <textarea
          rows={2}
          disabled={mode === 'next'}
          value={r1}
          onChange={(e) => {
            setR1(e.target.value);
            setFeedback(null);
          }}
          placeholder="1. Bisakah dua strategi yang berbeda sama-sama benar?"
          className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none"
        />
        <textarea
          rows={2}
          disabled={mode === 'next'}
          value={r2}
          onChange={(e) => {
            setR2(e.target.value);
            setFeedback(null);
          }}
          placeholder="2. Apa yang perlu dipertimbangkan ketika memilih strategi?"
          className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none"
        />
        <textarea
          rows={2}
          disabled={mode === 'next'}
          value={r3}
          onChange={(e) => {
            setR3(e.target.value);
            setFeedback(null);
          }}
          placeholder="3. Apa yang kamu pelajari tentang cara mengevaluasi alasan atau strategi?"
          className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none"
        />
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE 5 · MISI 3 · COMPARE & EVALUATE"
      missionTitle="The Gallery of Competing Strategies · Galeri Strategi"
      missionSubtitle="Membandingkan beberapa strategi penyelesaian, mengevaluasi kelebihan dan keterbatasannya, serta memilih dan mempertahankan strategi yang paling tepat."
      stageLabel={scene.tag}
      stageTip={scene.hint}
      stageFooter="Gunakan sentuhan layar atau tetikus · Strategi terbaik bergantung pada tujuan"
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1} dari ${SCENES.length} · Skor ${score}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      sceneIcon={scene.icon}
      kicker={scene.tag}
      title={finished ? 'Misi 3 Selesai!' : scene.title}
      description={finished ? 'Luar biasa! Kamu memilih strategi dengan bijak.' : scene.ins}
      feedback={feedback}
      actionLabel={
        finished
          ? onNextMission
            ? 'Lanjut ke Misi 4: Puncak Generalisasi'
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
      tinyNote="Kamu bisa mengubah jawaban sebelum memeriksa."
      stageContent={renderStage()}
      panelExtras={
        <div className="flex flex-col gap-3">
          <NpcDialogCard avatar={scene.avatar} speaker={scene.speaker} text={scene.say} />
          <DidacticalGatePanel
            title="Didactical Gate – Strategy Evaluation Gate"
            items={GATE_ITEMS}
            passedIds={passed}
          />
        </div>
      }
    />
  );
}
