import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import { DidacticalGatePanel, NpcDialogCard } from '../e3/FractionVisuals';

interface E05M04MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
  onGoToReflection?: () => void;
}

const SCENES = [
  {
    id: 'E5-S16',
    tag: 'CLASSIFY',
    speaker: 'Penjaga Puncak',
    avatar: '⛰️',
    icon: '🏷️',
    title: 'Selalu, kadang, atau tidak pernah?',
    say: 'Perhatikan beberapa pernyataan berikut! Tentukan apakah setiap pernyataan selalu benar, kadang benar, atau tidak pernah benar!',
    ins: 'Pilih satu kategori untuk setiap pernyataan.',
    hint: 'Klasifikasikan',
  },
  {
    id: 'E5-S17',
    tag: 'COUNTEREXAMPLE',
    speaker: 'Sage Penalaran',
    avatar: '🧙',
    icon: '⚡',
    title: 'Temukan contoh tandingan',
    say: 'Pernyataan berikut diklaim selalu benar: “Pembagian selalu menghasilkan bilangan lebih kecil.” Dapatkah kamu menemukan satu contoh yang menunjukkan bahwa pernyataan ini tidak selalu benar?',
    ins: 'Tulis satu contoh pembagian, lalu pilih alasan mengapa contoh itu membantah klaim.',
    hint: 'Cari counterexample',
  },
  {
    id: 'E5-S18',
    tag: 'CONDITIONS',
    speaker: 'Penjaga Puncak',
    avatar: '⛰️',
    icon: '📌',
    title: 'Tentukan syaratnya',
    say: 'Perhatikan generalisasi berikut! “Perkalian membuat bilangan lebih kecil.” Pernyataan ini masih terlalu umum. Lengkapi dengan syarat yang tepat!',
    ins: 'Lengkapi kalimat: Jika …, maka hasil perkaliannya … daripada bilangan awal.',
    hint: 'Lengkapi syarat',
  },
  {
    id: 'E5-S19',
    tag: 'EVALUATE',
    speaker: 'Sage Penalaran',
    avatar: '🧙',
    icon: '⚖️',
    title: 'Evaluasi klaim baru',
    say: 'Sekarang evaluasi pernyataan baru! Apakah pernyataan tersebut benar? Buktikan dengan contoh atau penalaran yang tepat!',
    ins: 'Nilai klaim, lalu pilih penalaran yang paling tepat.',
    hint: 'Benar atau salah?',
  },
  {
    id: 'E5-S20',
    tag: 'PRESENT',
    speaker: 'Penjaga Puncak',
    avatar: '⛰️',
    icon: '👑',
    title: 'Sajikan generalisasi',
    say: 'Saatnya menyajikan generalisasi akhir berdasarkan temuanmu! Tuliskan satu generalisasi yang benar, lengkap dengan syarat, bukti singkat, alasan, dan kesimpulan.',
    ins: 'Lengkapi lima bagian presentasi, lalu tulis dengan kata-katamu.',
    hint: 'Presentasi generalisasi',
  },
] as const;

const GATE_ITEMS = [
  { id: 'E5-S17', text: 'Menemukan counterexample secara tepat' },
  { id: 'E5-S18', text: 'Menyusun generalisasi dengan syarat' },
  { id: 'E5-S19', text: 'Mengevaluasi klaim berdasarkan bukti' },
] as const;

const S16_STATEMENTS = [
  { text: 'Perkalian membuat bilangan lebih besar.', correct: 'k' },
  { text: 'Pembagian membuat bilangan lebih kecil.', correct: 'k' },
  { text: '0,5 = ½.', correct: 'a' },
  { text: 'Jika pembilang tetap, semakin besar penyebut, semakin besar pecahan.', correct: 'n' },
] as const;

const S16_CATS = [
  { k: 'a', label: 'Selalu benar' },
  { k: 'k', label: 'Kadang benar' },
  { k: 'n', label: 'Tidak pernah benar' },
] as const;

const S20_PARTS = [
  {
    name: 'Klaim',
    a: 'Hasil perkalian lebih kecil dari bilangan awal.',
    b: 'Hasil perkalian selalu lebih besar.',
  },
  {
    name: 'Syarat',
    a: 'Bilangan positif dikalikan pecahan antara 0 dan 1.',
    b: 'Semua bilangan dikalikan semua bilangan.',
  },
  {
    name: 'Bukti',
    a: '¾ × ½ = 3/8 < ¾ dan ⅖ × ⅓ = 2/15 < ⅖.',
    b: 'Karena saya yakin begitu.',
  },
  {
    name: 'Alasan',
    a: 'Mengalikan dengan pecahan antara 0 dan 1 berarti mengambil sebagian dari bilangan itu.',
    b: 'Karena perkalian selalu mengecilkan.',
  },
  {
    name: 'Kesimpulan',
    a: 'Generalisasi berlaku bila syaratnya terpenuhi, dan tidak berlaku di luar syarat itu.',
    b: 'Generalisasi berlaku untuk semua kasus tanpa syarat.',
  },
] as const;

const parseFlexNumber = (raw: string): number => {
  const s = raw.trim().replace(',', '.');
  if (!s) return Number.NaN;
  if (s.includes('/')) {
    const [aStr, bStr] = s.split('/');
    const a = Number(aStr);
    const b = Number(bStr);
    return b === 0 ? Number.NaN : a / b;
  }
  return Number.parseFloat(s);
};

export function E05M04Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
  onGoToReflection,
}: E05M04MissionProps) {
  const { play } = useGameAudio();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [passed, setPassed] = useState<Set<string>>(() => new Set());
  const [mode, setMode] = useState<'check' | 'next'>('check');
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // S16
  const [s16Cats, setS16Cats] = useState<string[]>(['', '', '', '']);

  // S17
  const [s17A, setS17A] = useState('');
  const [s17B, setS17B] = useState('');
  const [s17C, setS17C] = useState('');
  const [s17Why, setS17Why] = useState('');

  // S18
  const [s18Cond, setS18Cond] = useState('');
  const [s18Res, setS18Res] = useState('');

  // S19
  const [s19Verdict, setS19Verdict] = useState('');
  const [s19Why, setS19Why] = useState('');

  // S20
  const [s20Parts, setS20Parts] = useState<string[]>(['', '', '', '', '']);
  const [s20Text, setS20Text] = useState('');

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
        onComplete(
          score,
          `Puncak Generalisasi selesai dengan skor ${score}/100. Siswa mengklasifikasikan klaim, menemukan counterexample pembagian, menetapkan syarat perkalian, mengevaluasi klaim baru, dan menyajikan generalisasi lengkap.`,
          [
            'Mengklasifikasikan pernyataan selalu, kadang, dan tidak pernah benar',
            'Menemukan contoh tandingan (counterexample) untuk pembagian pecahan',
            'Menyusun generalisasi bersyarat beserta bukti, alasan, dan batas keberlakuannya',
          ],
        );
      }
      return;
    }

    setTries((prev) => prev + 1);

    if (scene.id === 'E5-S16') {
      if (s16Cats.some((c) => !c)) {
        recordFail('Klasifikasikan keempat pernyataan dulu, ya.', s16Cats);
        return;
      }
      const bad = S16_STATEMENTS.map((st, idx) => (s16Cats[idx] === st.correct ? 0 : idx + 1)).filter(
        Boolean,
      );
      if (bad.length > 0) {
        recordFail(
          `Periksa pernyataan nomor ${bad.join(', ')}. Coba cari satu contoh yang membuat pernyataan itu salah.`,
          s16Cats,
        );
        return;
      }
      passScene(
        'Tepat! Tidak semua pernyataan sama: ada yang selalu benar, ada yang hanya benar pada kondisi tertentu, dan ada yang tidak pernah benar.',
      );
      return;
    }

    if (scene.id === 'E5-S17') {
      const a = parseFlexNumber(s17A);
      const b = parseFlexNumber(s17B);
      const c = parseFlexNumber(s17C);
      const fields = [
        { label: 'Contoh', value: `${s17A || '?'} ÷ ${s17B || '?'} = ${s17C || '?'}` },
        { label: 'Alasan', value: s17Why || '-' },
      ];
      if ([a, b, c].some((x) => Number.isNaN(x))) {
        recordFail(
          'Isi ketiga kolom contohmu dulu, ya. Boleh pakai pecahan seperti 1/2.',
          [],
          fields,
        );
        return;
      }
      if (!(a > 0 && b > 0 && b < 1)) {
        recordFail(
          'Ingat, coba bagi suatu bilangan positif dengan pecahan antara 0 dan 1.',
          [],
          fields,
        );
        return;
      }
      if (Math.abs(c - a / b) > 0.01) {
        recordFail('Hitung ulang hasil pembagiannya dengan teliti.', [], fields);
        return;
      }
      if (!s17Why) {
        recordFail('Pilih alasan mengapa contohmu membantah klaim.', [], fields);
        return;
      }
      if (s17Why === 'a') {
        passScene(
          `Tepat! Contoh tandingan seperti ${a} ÷ ${b} = ${Number(c.toFixed(2))} menunjukkan bahwa pembagian tidak selalu membuat bilangan lebih kecil.`,
        );
      } else {
        recordFail(
          'Contohmu benar, tetapi alasannya perlu menjelaskan mengapa hasilnya justru lebih besar.',
          [s17Why],
          fields,
        );
      }
      return;
    }

    if (scene.id === 'E5-S18') {
      if (!s18Cond || !s18Res) {
        recordFail('Lengkapi syarat dan hasilnya dulu, ya.', [s18Cond || '-', s18Res || '-']);
        return;
      }
      if (s18Cond === 'b') {
        recordFail(
          'Syaratnya masih terlalu umum. Apa jenis bilangan pengalinya agar hasilnya mengecil?',
          [s18Cond],
        );
        return;
      }
      if (s18Cond === 'c') {
        recordFail(
          s18Res === 'y'
            ? 'Pernyataan itu juga benar, tetapi tidak memperbaiki generalisasi tentang hasil yang lebih kecil.'
            : 'Coba periksa dengan 5 × 2: apakah hasilnya lebih kecil dari 5?',
          [s18Cond, s18Res],
        );
        return;
      }
      if (s18Res === 'x') {
        passScene(
          'Tepat! Generalisasi yang benar: jika bilangan positif dikalikan pecahan antara 0 dan 1, hasilnya lebih kecil daripada bilangan awal.',
        );
      } else {
        recordFail(
          'Syaratnya sudah tepat. Sekarang periksa hasilnya dengan contoh ¾ × ½.',
          [s18Cond, s18Res],
        );
      }
      return;
    }

    if (scene.id === 'E5-S19') {
      if (!s19Verdict || !s19Why) {
        recordFail('Pilih penilaian dan penalarannya dulu, ya.', [
          s19Verdict || '-',
          s19Why || '-',
        ]);
        return;
      }
      if (s19Verdict !== 't' || s19Why === 'c') {
        recordFail(
          'Coba uji dengan contoh: ⅔ × ½ = ⅓. Apakah hasilnya lebih kecil dari kedua pecahan?',
          [s19Verdict, s19Why],
        );
        return;
      }
      if (s19Why === 'b') {
        recordFail(
          'Satu contoh belum cukup untuk membuktikan klaim. Perlu alasan yang berlaku umum.',
          [s19Verdict, s19Why],
        );
        return;
      }
      passScene(
        'Tepat! Klaim itu benar karena mengalikan dengan pecahan kurang dari 1 berarti mengambil sebagian dari bilangan tersebut.',
      );
      return;
    }

    if (scene.id === 'E5-S20') {
      if (s20Parts.some((p) => !p)) {
        recordFail('Lengkapi kelima bagian presentasi dulu, ya.', s20Parts);
        return;
      }
      const bad = S20_PARTS.filter((_, idx) => s20Parts[idx] !== 'a').map((p) => p.name);
      if (bad.length > 0) {
        recordFail(
          `Periksa bagian: ${bad.join(', ')}. Generalisasi yang baik menyebut syarat, bukti, dan batas keberlakuannya.`,
          bad,
        );
        return;
      }
      if (s20Text.trim().length < 10) {
        recordFail('Tulis generalisasimu dengan kata-katamu sendiri, ya.', s20Parts, [
          { label: 'Generalisasi', value: s20Text.trim() || '(kosong)' },
        ]);
        return;
      }
      passScene(
        'Luar biasa! Generalisasimu lengkap: klaim, syarat, bukti, alasan, dan kesimpulan yang masuk akal.',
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
    setS16Cats(['', '', '', '']);
    setS17A('');
    setS17B('');
    setS17C('');
    setS17Why('');
    setS18Cond('');
    setS18Res('');
    setS19Verdict('');
    setS19Why('');
    setS20Parts(['', '', '', '', '']);
    setS20Text('');
  };

  const renderStage = () => {
    if (finished) {
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-amber-50 p-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-3xl shadow-xs">
            ⛰️
          </div>
          <h3 className="font-display text-2xl font-extrabold text-slate-900">Misi 4 Selesai!</h3>
          <p className="max-w-lg text-sm leading-relaxed text-slate-700">
            Kamu mengklasifikasikan klaim, menemukan contoh tandingan, menentukan syarat,
            mengevaluasi klaim baru, dan menyajikan generalisasi yang logis.
          </p>
          <p className="text-sm font-extrabold text-orange-800">
            💎 Generalization Crystal diperoleh!
          </p>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-orange-300 bg-white px-5 py-2.5 text-base font-extrabold text-orange-800 shadow-xs">
            <Sparkles className="h-4 w-4 text-orange-600" aria-hidden="true" />
            <span>Skor: {score} / 100</span>
          </div>
        </div>
      );
    }

    if (scene.id === 'E5-S16') {
      return (
        <div className="flex flex-col gap-4">
          {S16_STATEMENTS.map((stmt, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-slate-50/75 p-3.5"
            >
              <p className="text-sm font-bold text-slate-900">
                {idx + 1}. {stmt.text}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {S16_CATS.map((cat) => {
                  const selected = s16Cats[idx] === cat.k;
                  return (
                    <button
                      key={cat.k}
                      type="button"
                      disabled={mode === 'next'}
                      onClick={() => {
                        play('click');
                        setFeedback(null);
                        setS16Cats((prev) => prev.map((v, i) => (i === idx ? cat.k : v)));
                      }}
                      className={`min-h-[44px] rounded-xl border-2 px-2 py-1.5 text-xs font-extrabold transition-all ${
                        selected
                          ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-orange-300'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (scene.id === 'E5-S17') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-orange-200 bg-orange-50/75 p-4 text-sm text-slate-800">
            <strong>Klaim:</strong> “Pembagian selalu menghasilkan bilangan lebih kecil.”
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/90 p-4">
            <span className="font-display text-base font-extrabold text-slate-800">Contohku:</span>
            <input
              type="text"
              inputMode="decimal"
              aria-label="Bilangan yang dibagi"
              placeholder="…"
              disabled={mode === 'next'}
              value={s17A}
              onChange={(e) => {
                setS17A(e.target.value);
                setFeedback(null);
              }}
              className="h-11 w-20 rounded-xl border-2 border-slate-300 bg-white text-center text-base font-extrabold text-slate-900 focus:border-orange-500 focus:outline-none"
            />
            <span className="font-display text-xl font-extrabold text-slate-500">÷</span>
            <input
              type="text"
              inputMode="decimal"
              aria-label="Bilangan pembagi"
              placeholder="…"
              disabled={mode === 'next'}
              value={s17B}
              onChange={(e) => {
                setS17B(e.target.value);
                setFeedback(null);
              }}
              className="h-11 w-20 rounded-xl border-2 border-slate-300 bg-white text-center text-base font-extrabold text-slate-900 focus:border-orange-500 focus:outline-none"
            />
            <span className="font-display text-xl font-extrabold text-slate-500">=</span>
            <input
              type="text"
              inputMode="decimal"
              aria-label="Hasil pembagian"
              placeholder="…"
              disabled={mode === 'next'}
              value={s17C}
              onChange={(e) => {
                setS17C(e.target.value);
                setFeedback(null);
              }}
              className="h-11 w-20 rounded-xl border-2 border-slate-300 bg-white text-center text-base font-extrabold text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2">
            {[
              {
                k: 'a',
                label: 'Membagi dengan bilangan antara 0 dan 1 menghasilkan hasil yang lebih besar.',
              },
              { k: 'b', label: 'Hasil pembagian selalu besar.' },
            ].map((item) => (
              <button
                key={item.k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS17Why(item.k);
                  setFeedback(null);
                }}
                className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
                  s17Why === item.k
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

    if (scene.id === 'E5-S18') {
      return (
        <div className="flex flex-col gap-4">
          <div>
            <p className="mb-2 text-sm font-extrabold text-orange-950">Jika …</p>
            <div className="flex flex-col gap-2">
              {[
                { k: 'a', label: 'bilangan positif dikalikan pecahan antara 0 dan 1' },
                { k: 'b', label: 'bilangan dikalikan bilangan apa pun' },
                { k: 'c', label: 'bilangan positif dikalikan bilangan lebih dari 1' },
              ].map((item) => (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS18Cond(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
                    s18Cond === item.k
                      ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-extrabold text-orange-950">
              maka hasil perkaliannya … daripada bilangan awal.
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { k: 'x', label: 'lebih kecil' },
                { k: 'y', label: 'lebih besar' },
                { k: 'z', label: 'sama' },
              ].map((item) => (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS18Res(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[48px] rounded-2xl border-2 px-3 py-2 text-sm font-extrabold transition-all ${
                    s18Res === item.k
                      ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (scene.id === 'E5-S19') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-orange-200 bg-orange-50/75 p-4 text-sm text-slate-800">
            <strong>Klaim:</strong> “Jika dua pecahan positif kurang dari 1 dikalikan, hasilnya
            selalu lebih kecil daripada pecahan tersebut.”
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { k: 't', label: 'Benar' },
              { k: 'f', label: 'Salah' },
            ].map((item) => (
              <button
                key={item.k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS19Verdict(item.k);
                  setFeedback(null);
                }}
                className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold transition-all ${
                  s19Verdict === item.k
                    ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">
              Penalaran
            </p>
            {[
              {
                k: 'a',
                label:
                  'Benar: mengalikan dengan pecahan kurang dari 1 mengambil sebagian dari bilangan itu, jadi hasilnya lebih kecil dari kedua faktor.',
              },
              { k: 'b', label: 'Benar karena ½ × ¼ = ⅛ sudah cukup membuktikan.' },
              { k: 'c', label: 'Salah karena perkalian selalu membesarkan.' },
            ].map((item) => (
              <button
                key={item.k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS19Why(item.k);
                  setFeedback(null);
                }}
                className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
                  s19Why === item.k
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
        {S20_PARTS.map((part, idx) => (
          <div key={part.name} className="flex flex-col gap-1.5">
            <p className="text-xs font-extrabold tracking-wide text-orange-900 uppercase">
              {part.name}
            </p>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {(['a', 'b'] as const).map((choice) => {
                const selected = s20Parts[idx] === choice;
                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={mode === 'next'}
                    onClick={() => {
                      play('click');
                      setFeedback(null);
                      setS20Parts((prev) => prev.map((v, i) => (i === idx ? choice : v)));
                    }}
                    className={`min-h-[44px] rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition-all ${
                      selected
                        ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300'
                    }`}
                  >
                    {part[choice]}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <textarea
          rows={3}
          disabled={mode === 'next'}
          value={s20Text}
          onChange={(e) => {
            setS20Text(e.target.value);
            setFeedback(null);
          }}
          placeholder="Tulis generalisasimu dengan kata-katamu sendiri…"
          className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none"
        />
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE 5 · MISI 4 · GENERALIZE"
      missionTitle="The Summit of Generalization · Puncak Generalisasi"
      missionSubtitle="Menarik generalisasi berdasarkan bukti, menentukan batas keberlakuan suatu pernyataan, dan mengevaluasi keberlakuannya secara logis."
      stageLabel={scene.tag}
      stageTip={scene.hint}
      stageFooter="Gunakan sentuhan layar atau tetikus · Generalisasi harus jelas syaratnya"
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1} dari ${SCENES.length} · Skor ${score}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      sceneIcon={scene.icon}
      kicker={scene.tag}
      title={finished ? 'Misi 4 Selesai!' : scene.title}
      description={finished ? 'Luar biasa! Kamu mencapai puncak generalisasi.' : scene.ins}
      feedback={feedback}
      actionLabel={
        finished
          ? onGoToReflection
            ? 'Lanjut ke Ruang Refleksi Episode 5'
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
            title="Didactical Gate – Generalization Gate"
            items={GATE_ITEMS}
            passedIds={passed}
          />
        </div>
      }
    />
  );
}
