import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import {
  DidacticalGatePanel,
  NpcDialogCard,
  VisualBarModel,
} from '../e3/FractionVisuals';

interface E04M04MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
  onGoToReflection?: () => void;
}

const SCENES = [
  {
    id: 'S16',
    tag: 'EXPLORE',
    speaker: 'Ketua Dewan',
    avatar: '👑',
    icon: '📜',
    title: 'Masalah Dewan',
    say: 'Kami harus membagi persediaan 120 kg bahan makanan untuk keempat kerajaan. Bisakah kamu membangun model dan menentukan pembagiannya yang tepat?',
    ins: 'Baca permintaan tiap kerajaan, lalu pilih tujuan masalahnya.',
    hint: 'Baca & pilih tujuan',
  },
  {
    id: 'S17',
    tag: 'STRUCTURE',
    speaker: 'Penasihat Akademi',
    avatar: '🎓',
    icon: '📊',
    title: 'Susun informasi dalam tabel',
    say: 'Organisasikan data ke dalam tabel. Tentukan representasi dan model perkalian untuk setiap kerajaan.',
    ins: 'Pilih model yang tepat untuk tiap kerajaan.',
    hint: 'Isi tabel model',
  },
  {
    id: 'S18',
    tag: 'MODEL',
    speaker: 'Sage Bijak',
    avatar: '🧙',
    icon: '📐',
    title: 'Bandingkan dua model',
    say: 'Berikut dua model. Model mana yang lebih jelas, mudah dipahami, dan sesuai untuk menentukan pembagian? Berikan alasanmu!',
    ins: 'Pilih satu model, lalu pilih alasan yang sesuai.',
    hint: 'Pilih model & alasan',
  },
  {
    id: 'S19',
    tag: 'SOLVE',
    speaker: 'Penguji Validasi',
    avatar: '🧪',
    icon: '🧮',
    title: 'Hitung, periksa, dan revisi',
    say: 'Hitung hasil tiap kerajaan, periksa kewajarannya, dan revisi modelmu jika ada ketidaksesuaian.',
    ins: 'Isi hitungan, lalu jawab dua pertanyaan pemeriksaan.',
    hint: 'Hitung & periksa',
  },
  {
    id: 'S20',
    tag: 'DECIDE',
    speaker: 'Ketua Dewan',
    avatar: '👑',
    icon: '⚖️',
    title: 'Keputusan akhir',
    say: 'Presentasikan keputusanmu kepada Dewan. Gunakan model, perhitungan, dan alasan yang dapat dipertanggungjawabkan!',
    ins: 'Pilih keputusan dan alasannya.',
    hint: 'Pilih keputusan & alasan',
  },
] as const;

const GATE_ITEMS = [
  { id: 'S17', text: 'Memahami dan mengorganisasi informasi' },
  { id: 'S18', text: 'Membangun dan memilih model yang efektif' },
  { id: 'S19', text: 'Melakukan perhitungan dan validasi hasil' },
] as const;

const S17_ROWS = [
  {
    kingdom: 'A',
    repr: '¾',
    options: ['¾ × 120', '¾ + 120', '120 ÷ ¾'],
    correctIdx: '0',
  },
  {
    kingdom: 'B',
    repr: '0,6',
    options: ['0,6 + 120', '0,6 × 120', '120 − 0,6'],
    correctIdx: '1',
  },
  {
    kingdom: 'C',
    repr: '⅖',
    options: ['⅖ × 120', '⅖ + 120', '120 ÷ ⅖'],
    correctIdx: '0',
  },
  {
    kingdom: 'D',
    repr: 'Sisa',
    options: ['A + B + C', '120 − (A + B + C)', '120 + (A + B + C)'],
    correctIdx: '1',
  },
] as const;

const parseNum = (val: string) => {
  const cleaned = val.trim().replace(',', '.');
  if (!cleaned) return Number.NaN;
  return Number.parseFloat(cleaned);
};

export function E04M04Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
  onGoToReflection,
}: E04M04MissionProps) {
  const { play } = useGameAudio();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [passed, setPassed] = useState<Set<string>>(() => new Set());
  const [mode, setMode] = useState<'check' | 'next'>('check');
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // S16
  const [s16Q, setS16Q] = useState('');

  // S17
  const [s17Table, setS17Table] = useState<Record<string, string>>({
    A: '',
    B: '',
    C: '',
    D: '',
  });

  // S18
  const [s18Model, setS18Model] = useState('');
  const [s18Why, setS18Why] = useState('');

  // S19
  const [s19A, setS19A] = useState('');
  const [s19B, setS19B] = useState('');
  const [s19C, setS19C] = useState('');
  const [s19T, setS19T] = useState('');
  const [s19Over, setS19Over] = useState('');
  const [s19Rev, setS19Rev] = useState('');

  // S20
  const [s20Dec, setS20Dec] = useState('');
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
          `Dewan Empat Kerajaan selesai dengan skor ${score}/100. Siswa menyusun tabel pemodelan 120 kg, membandingkan model, menghitung 90+72+48=210 kg, mendeteksi kelebihan permintaan, dan memutuskan revisi.`,
          [
            'Mengorganisasi masalah 120 kg dalam tabel model matematika',
            'Memilih model disertai alasan logis',
            'Menghitung hasil, memvalidasi keterbatasan persediaan 120 kg, dan merevisi keputusan',
          ],
        );
      }
      return;
    }

    setTries((prev) => prev + 1);

    if (scene.id === 'S16') {
      if (!s16Q) {
        recordFail('Pilih satu tujuan dulu, ya.', []);
        return;
      }
      if (s16Q === 'a') {
        passScene(
          'Bagus! Kamu memahami situasinya. Sekarang, tentukan informasi mana yang relevan untuk keputusan kita.',
        );
      } else {
        recordFail(
          'Baca lagi: apa yang harus diputuskan Dewan tentang 120 kg itu, dan apakah persediaannya cukup?',
          [s16Q.toUpperCase()],
        );
      }
      return;
    }

    if (scene.id === 'S17') {
      const fields = S17_ROWS.map((row) => ({
        label: `Kerajaan ${row.kingdom}`,
        value:
          s17Table[row.kingdom] === ''
            ? '(kosong)'
            : row.options[Number(s17Table[row.kingdom])] ?? '-',
      }));
      if (S17_ROWS.some((row) => s17Table[row.kingdom] === '')) {
        recordFail('Isi model untuk keempat kerajaan dulu, ya.', [], fields);
        return;
      }
      const bad = S17_ROWS.filter((row) => s17Table[row.kingdom] !== row.correctIdx).map(
        (row) => row.kingdom,
      );
      if (bad.length === 0) {
        passScene(
          'Tepat! Tabelmu sudah lengkap dan relasinya benar. Sekarang, bangun model berdasarkan tabel ini.',
        );
      } else if (bad.includes('D') && bad.length === 1) {
        recordFail(
          'Kerajaan D adalah sisa: persediaan dikurangi bagian yang sudah dibagikan.',
          bad,
          fields,
        );
      } else {
        recordFail(
          `Periksa kerajaan ${bad.join(', ')}. "Dari" pada pecahan berarti dikali; sisa berarti dikurangi.`,
          bad,
          fields,
        );
      }
      return;
    }

    if (scene.id === 'S18') {
      if (!s18Model || !s18Why) {
        recordFail('Pilih model dan alasannya dulu, ya.', [s18Model || '-', s18Why || '-']);
        return;
      }
      if (s18Why === 'x') {
        recordFail(
          'Alasannya perlu tentang kejelasan, relasi, atau efisiensi model, bukan tampilan.',
          [s18Model, s18Why],
        );
        return;
      }
      if (s18Why !== s18Model) {
        recordFail(
          'Alasanmu menjelaskan model yang lain. Cocokkan alasan dengan model yang kamu pilih.',
          [s18Model, s18Why],
        );
        return;
      }
      passScene(
        'Bagus! Kamu tidak hanya memilih model, tetapi juga memberi alasan yang logis. Sekarang, gunakan model tersebut untuk menghitung.',
      );
      return;
    }

    if (scene.id === 'S19') {
      const a = parseNum(s19A);
      const b = parseNum(s19B);
      const c = parseNum(s19C);
      const t = parseNum(s19T);
      const fields = [
        { label: 'A', value: s19A || '-' },
        { label: 'B', value: s19B || '-' },
        { label: 'C', value: s19C || '-' },
        { label: 'Total A+B+C', value: s19T || '-' },
        { label: 'Banding 120 kg', value: s19Over || '-' },
        { label: 'Revisi', value: s19Rev || '-' },
      ];
      if (a !== 90 || b !== 72 || c !== 48) {
        recordFail('Hitung per kerajaan: ¾ × 120, 0,6 × 120, dan ⅖ × 120.', [], fields);
        return;
      }
      if (t !== 210) {
        recordFail('Jumlahkan A + B + C dengan teliti.', [], fields);
        return;
      }
      if (s19Over !== 'y') {
        recordFail('Bandingkan totalmu dengan persediaan 120 kg.', [], fields);
        return;
      }
      if (s19Rev !== 'y') {
        recordFail('Jika sisa D = 120 − total, hasilnya apakah masuk akal?', [], fields);
        return;
      }
      passScene(
        'Hebat! Total permintaan 210 kg melebihi persediaan 120 kg, sehingga D = 120 − 210 = −90 tidak mungkin. Pembagian perlu direvisi.',
      );
      return;
    }

    if (scene.id === 'S20') {
      if (!s20Dec || !s20Why) {
        recordFail('Pilih keputusan dan alasannya dulu, ya.', [s20Dec || '-', s20Why || '-']);
        return;
      }
      if (s20Dec !== 'b') {
        recordFail(
          'Periksa lagi: apakah keputusan itu bisa dipenuhi dengan persediaan 120 kg? Hitung totalnya.',
          [s20Dec, s20Why],
        );
        return;
      }
      if (s20Why !== 'a') {
        recordFail(
          'Keputusanmu benar, tetapi alasannya perlu mengacu pada perbandingan total permintaan dan persediaan.',
          [s20Dec, s20Why],
        );
        return;
      }
      passScene(
        'Luar biasa! Keputusanmu tepat, lengkap, dan dapat dipertanggungjawabkan: model, hitungan, dan validasi mendukungnya.',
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
    setS16Q('');
    setS17Table({ A: '', B: '', C: '', D: '' });
    setS18Model('');
    setS18Why('');
    setS19A('');
    setS19B('');
    setS19C('');
    setS19T('');
    setS19Over('');
    setS19Rev('');
    setS20Dec('');
    setS20Why('');
  };

  const renderStage = () => {
    if (finished) {
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-violet-50 p-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-3xl shadow-xs">
            👑
          </div>
          <h3 className="font-display text-2xl font-extrabold text-slate-900">Misi 4 Selesai!</h3>
          <p className="max-w-lg text-sm leading-relaxed text-slate-700">
            Kamu mengintegrasikan seluruh proses pemodelan: memahami, menyusun, membandingkan model,
            menghitung, memvalidasi, dan memutuskan.
          </p>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-300 bg-white px-5 py-2.5 text-base font-extrabold text-amber-800 shadow-xs">
            <Sparkles className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <span>Skor: {score} / 100</span>
          </div>
        </div>
      );
    }

    if (scene.id === 'S16') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/75 p-4 text-sm text-slate-800">
            <p className="font-extrabold text-amber-950">Empat kerajaan membutuhkan bantuanmu!</p>
            <p className="mt-0.5 font-semibold">Persediaan: 120 kg bahan makanan.</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { k: 'A', desc: '¾ dari 120 kg' },
              { k: 'B', desc: '0,6 dari 120 kg' },
              { k: 'C', desc: '⅖ dari 120 kg' },
              { k: 'D', desc: 'Sisa persediaan' },
            ].map((item) => (
              <div
                key={item.k}
                className="rounded-2xl border border-slate-200 bg-white p-3 text-center shadow-xs"
              >
                <p className="text-xs font-extrabold tracking-wide text-amber-700 uppercase">
                  Kerajaan {item.k}
                </p>
                <p className="mt-1 text-sm font-extrabold text-slate-900">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            {[
              {
                k: 'a',
                label:
                  'A. Menentukan bagian tiap kerajaan dari 120 kg dan memeriksa apakah pembagiannya cukup.',
              },
              { k: 'b', label: 'B. Hanya menjumlahkan semua pecahan.' },
              { k: 'c', label: 'C. Mencari kerajaan dengan pecahan terbesar saja.' },
            ].map((item) => {
              const selected = s16Q === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS16Q(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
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

    if (scene.id === 'S17') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/75 px-4 py-3 text-sm font-bold text-amber-950">
            Susun informasi ke dalam tabel pemodelan!
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-extrabold tracking-wide text-slate-600 uppercase">
                  <th className="px-3 py-3">Kerajaan</th>
                  <th className="px-3 py-3">Representasi</th>
                  <th className="px-3 py-3">Model</th>
                </tr>
              </thead>
              <tbody>
                {S17_ROWS.map((row) => (
                  <tr key={row.kingdom} className="border-b border-slate-100 last:border-b-0">
                    <td className="px-3 py-2.5 font-extrabold text-slate-900">{row.kingdom}</td>
                    <td className="px-3 py-2.5 font-bold text-amber-800">{row.repr}</td>
                    <td className="px-3 py-2">
                      <select
                        aria-label={`Model kerajaan ${row.kingdom}`}
                        disabled={mode === 'next'}
                        value={s17Table[row.kingdom]}
                        onChange={(e) => {
                          play('click');
                          setS17Table((prev) => ({ ...prev, [row.kingdom]: e.target.value }));
                          setFeedback(null);
                        }}
                        className="min-h-[44px] w-full rounded-xl border-2 border-slate-300 bg-white px-2.5 text-sm font-bold text-slate-900 focus:border-amber-500 focus:outline-none"
                      >
                        <option value="">– pilih –</option>
                        {row.options.map((optLabel, idx) => (
                          <option key={idx} value={String(idx)}>
                            {optLabel}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    if (scene.id === 'S18') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/75 px-4 py-3 text-sm font-bold text-amber-950">
            Pilih dan bandingkan dua model penyelesaian!
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-slate-50/90 p-3.5">
              <p className="text-sm font-extrabold text-slate-900">Model A – Diagram batang</p>
              <VisualBarModel n={3} d={4} accentClass="bg-amber-500 border-amber-600" />
              <p className="text-xs font-bold text-slate-600">¾ dari 120 kg</p>
            </div>

            <div className="flex flex-col gap-1 rounded-2xl border border-slate-200 bg-slate-50/90 p-3.5 text-xs font-bold text-slate-800 sm:text-sm">
              <p className="text-sm font-extrabold text-slate-900">Model B – Ekspresi simbolik</p>
              <p>A = ¾ × 120</p>
              <p>B = 0,6 × 120</p>
              <p>C = ⅖ × 120</p>
              <p>D = 120 − (A + B + C)</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { k: 'v', label: 'Model A' },
              { k: 's', label: 'Model B' },
            ].map((item) => {
              const selected = s18Model === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS18Model(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold transition-all ${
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

          <div className="flex flex-col gap-2">
            <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">Alasan</p>
            {[
              { k: 'v', label: 'Diagram batang menunjukkan bagian terhadap 120 kg secara visual.' },
              {
                k: 's',
                label:
                  'Ekspresi simbolik langsung menghitung kg tiap kerajaan dan mudah diperiksa totalnya.',
              },
              { k: 'x', label: 'Karena tampilannya lebih menarik.' },
            ].map((item) => {
              const selected = s18Why === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS18Why(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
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

    if (scene.id === 'S19') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/75 px-4 py-3 text-sm font-bold text-amber-950">
            Hitung, periksa, dan revisi jika diperlukan!
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {[
              { label: 'A = ¾ × 120 =', val: s19A, set: setS19A, aria: 'Nilai A' },
              { label: 'B = 0,6 × 120 =', val: s19B, set: setS19B, aria: 'Nilai B' },
              { label: 'C = ⅖ × 120 =', val: s19C, set: setS19C, aria: 'Nilai C' },
              { label: 'A + B + C =', val: s19T, set: setS19T, aria: 'Total A tambah B tambah C' },
            ].map((row) => (
              <div
                key={row.aria}
                className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5"
              >
                <span className="text-sm font-extrabold text-slate-800">{row.label}</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    inputMode="decimal"
                    aria-label={row.aria}
                    placeholder="?"
                    disabled={mode === 'next'}
                    value={row.val}
                    onChange={(e) => {
                      row.set(e.target.value);
                      setFeedback(null);
                    }}
                    className="h-11 w-20 rounded-xl border-2 border-slate-300 bg-slate-50 text-center text-base font-extrabold text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none"
                  />
                  <span className="text-xs font-extrabold text-slate-500">kg</span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[
              { k: 'y', label: 'Total melebihi 120 kg' },
              { k: 'n', label: 'Total tidak melebihi 120 kg' },
            ].map((item) => {
              const selected = s19Over === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS19Over(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold transition-all ${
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

          <div className="grid grid-cols-2 gap-2">
            {[
              { k: 'y', label: 'Perlu revisi' },
              { k: 'n', label: 'Tidak perlu revisi' },
            ].map((item) => {
              const selected = s19Rev === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS19Rev(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold transition-all ${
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

    return (
      <div className="flex flex-col gap-4">
        <div className="rounded-2xl border border-amber-200 bg-amber-50/75 px-4 py-3 text-sm font-bold text-amber-950">
          Sampaikan keputusanmu kepada Dewan!
        </div>

        <div className="flex flex-col gap-2">
          {[
            { k: 'a', label: 'A. A: 90 kg, B: 72 kg, C: 48 kg, D: 0 kg (sesuai permintaan).' },
            {
              k: 'b',
              label:
                'B. Permintaan total 210 kg melebihi 120 kg, jadi pembagian dikurangi atau dirundingkan ulang agar totalnya 120 kg.',
            },
            { k: 'c', label: 'C. D memberi 90 kg kepada kerajaan lain.' },
          ].map((item) => {
            const selected = s20Dec === item.k;
            return (
              <button
                key={item.k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS20Dec(item.k);
                  setFeedback(null);
                }}
                className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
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

        <div className="flex flex-col gap-2">
          <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">Alasan</p>
          {[
            { k: 'a', label: 'Karena total permintaan (210 kg) lebih besar daripada persediaan (120 kg).' },
            { k: 'b', label: 'Karena 90 kg adalah bagian terbesar.' },
          ].map((item) => {
            const selected = s20Why === item.k;
            return (
              <button
                key={item.k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS20Why(item.k);
                  setFeedback(null);
                }}
                className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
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
  };

  return (
    <MissionShell
      missionBadge="EPISODE 4 · MISI 4 · APPLY & DECIDE"
      missionTitle="The Council of the Four Kingdoms · Dewan Empat Kerajaan"
      missionSubtitle="Mengintegrasikan seluruh proses pemodelan untuk menyelesaikan masalah kompleks dan mengambil keputusan yang tepat dalam konteks nyata."
      stageLabel={scene.tag}
      stageTip={scene.hint}
      stageFooter="Gunakan sentuhan layar atau tetikus · Persediaan 120 kg bahan makanan"
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1} dari ${SCENES.length} · Skor ${score}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      sceneIcon={scene.icon}
      kicker={scene.tag}
      title={finished ? 'Misi 4 Selesai!' : scene.title}
      description={finished ? 'Luar biasa! Dewan menerima keputusanmu.' : scene.ins}
      feedback={feedback}
      actionLabel={
        finished
          ? onGoToReflection
            ? 'Lanjut ke Ruang Refleksi Episode 4'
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
            title="Didactical Gate – Integrated Modelling"
            items={GATE_ITEMS}
            passedIds={passed}
          />
        </div>
      }
    />
  );
}
