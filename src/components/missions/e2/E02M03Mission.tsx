import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';

interface E02M03MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
}

const STEPS = [
  {
    id: 'S11',
    label: 'OBSERVING MEASUREMENT PATTERNS',
    kicker: 'MISI 3 · OBSERVING MEASUREMENT PATTERNS',
    overlay: 'Pola Pengukuran',
    icon: '🔎',
    title: 'Mengamati pola pengukuran',
    description: 'Bandingkan banyaknya unit yang termuat saat ukuran unit berubah.',
    total: 1,
  },
  {
    id: 'S12',
    label: 'RESCALING THE UNITS',
    kicker: 'MISI 3 · RESCALING THE UNITS',
    overlay: 'Penyamaan Unit',
    icon: '⚖️',
    title: 'Menyamakan ukuran unit',
    description: 'Ubah kuantitas ke unit bersama sebelum menghitung banyaknya unit yang termuat.',
    total: 2,
  },
  {
    id: 'S13',
    label: 'BUILDING THE RECIPROCAL HYPOTHESIS',
    kicker: 'MISI 3 · BUILDING THE RECIPROCAL HYPOTHESIS',
    overlay: 'Hipotesis Kebalikan',
    icon: '💡',
    title: 'Membangun hipotesis kebalikan',
    description: 'Gunakan makna pengukuran untuk menjelaskan dugaan aturan pembagian pecahan.',
    total: 2,
  },
  {
    id: 'S14',
    label: 'TESTING AND EXPLAINING THE RULE',
    kicker: 'MISI 3 · TESTING AND EXPLAINING THE RULE',
    overlay: 'Pengujian Aturan',
    icon: '🧮',
    title: 'Menguji dan menjelaskan aturan',
    description: 'Uji aturan pada contoh baru dan jelaskan hasilnya menggunakan unit bersama.',
    total: 3,
  },
  {
    id: 'S15',
    label: 'MISSION 3 REFLECTION',
    kicker: 'MISI 3 · REFLEKSI',
    overlay: 'Refleksi Misi',
    icon: '✍️',
    title: 'Refleksi Misi 3',
    description:
      'Refleksikan aturan yang ditemukan, strategi yang membantu, dan bagian yang masih ingin dipahami.',
    total: 2,
  },
] as const;

function ObservatoryStrip({
  parts,
  filled,
  accentClass = 'bg-sky-500 border-sky-600',
}: {
  parts: number;
  filled: number;
  accentClass?: string;
}) {
  return (
    <div
      className="grid gap-1"
      style={{ gridTemplateColumns: `repeat(${parts}, minmax(0, 1fr))` }}
      role="img"
      aria-label={`${filled} dari ${parts} unit terisi`}
    >
      {Array.from({ length: parts }, (_, idx) => (
        <span
          key={idx}
          className={`h-7 rounded-md border ${
            idx < filled ? accentClass : 'border-slate-200 bg-slate-100'
          }`}
        />
      ))}
    </div>
  );
}

export function E02M03Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
}: E02M03MissionProps) {
  const { play } = useGameAudio();

  const [stepIndex, setStepIndex] = useState(0);
  const [locked, setLocked] = useState(false);
  const [finished, setFinished] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // S11
  const [s11Pattern, setS11Pattern] = useState('');
  // S12
  const [s12Equiv, setS12Equiv] = useState('');
  const [s12Count, setS12Count] = useState('');
  const [scaffoldVisible, setScaffoldVisible] = useState(false);
  // S13
  const [s13Factor, setS13Factor] = useState('');
  const [s13Reason, setS13Reason] = useState('');
  // S14
  const [s14First, setS14First] = useState('');
  const [s14Second, setS14Second] = useState('');
  const [s14Reason, setS14Reason] = useState('');
  const [s14Scaffold, setS14Scaffold] = useState(false);
  // S15
  const [reflectionConcept, setReflectionConcept] = useState('');
  const [reflectionStrategy, setReflectionStrategy] = useState('');
  const [s15Scaffold, setS15Scaffold] = useState(false);

  const step = STEPS[stepIndex];

  const completeStep = (message: string) => {
    setLocked(true);
    play(stepIndex === STEPS.length - 1 ? 'complete' : 'correct');
    setFeedback({ message, isSuccess: true });

    if (stepIndex === STEPS.length - 1) {
      setFinished(true);
      const score = Math.max(70, 100 - wrongCount * 5);
      onComplete(
        score,
        `Mengamati pola unit mengecil, menyamakan unit (3/2 = 6/4), menyusun hipotesis kebalikan a/b ÷ c/d = a/b × d/c, menguji 3/4 ÷ 2/5 = 15/8 dan 7/6 ÷ 1/3 = 7/2, serta refleksi.`,
        [
          'Menyamakan ukuran unit sebelum membagi pecahan',
          'Menjelaskan aturan kebalikan pembagian pecahan berdasarkan makna pengukuran',
        ],
      );
    }
  };

  const recordWrong = (
    message: string,
    selectedLabels: string[],
    fields: Array<{ label: string; value: string }> = [],
  ) => {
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
      setLocked(false);
      setFeedback(null);
      setScaffoldVisible(false);
      return;
    }

    if (stepIndex === 0) {
      if (s11Pattern === 'more') {
        completeStep(
          'Benar. Untuk kuantitas yang sama, unit yang lebih kecil membuat lebih banyak unit termuat.',
        );
      } else {
        recordWrong(
          'Amati kembali strip: 3 unit 1/4 dan 6 unit 1/8 sama-sama membentuk 3/4. Saat unit mengecil, unit yang termuat bertambah.',
          s11Pattern ? [s11Pattern] : [],
        );
      }
      return;
    }

    if (stepIndex === 1) {
      if (s12Equiv === '6/4' && s12Count === '6') {
        completeStep('Tepat. 3/2 = 6/4, jadi ada enam unit 1/4 di dalam 3/2.');
      } else {
        recordWrong(
          'Gunakan unit bersama 1/4. Karena 1/2 = 2/4, maka 3/2 = 6/4.',
          [],
          [
            { label: 'Pecahan setara 3/2', value: s12Equiv || '-' },
            { label: 'Banyak unit 1/4', value: s12Count || '-' },
          ],
        );
      }
      return;
    }

    if (stepIndex === 2) {
      if (s13Factor === 'd/c' && s13Reason === 'unit') {
        completeStep(
          'Hipotesismu menghubungkan pembagi sebagai ukuran unit dengan perkalian oleh kebalikannya.',
        );
      } else {
        recordWrong(
          'c/d adalah ukuran unit. Pikirkan bagaimana penyamaan unit mengubah ukuran itu sebelum menghitung banyaknya unit.',
          [],
          [
            { label: 'Faktor pengali', value: s13Factor || '-' },
            { label: 'Alasan model', value: s13Reason || '-' },
          ],
        );
      }
      return;
    }

    if (stepIndex === 3) {
      if (s14First === '15/8' && s14Second === '7/2' && s14Reason === 'unit') {
        completeStep(
          'Perhitungan dan alasan tepat: hasilnya cocok dengan makna banyak unit yang termuat.',
        );
      } else {
        setS14Scaffold(true);
        recordWrong(
          'Periksa kembali perkalian dengan kebalikan dan jelaskan hasil menggunakan unit bersama. Petunjuk model ditampilkan.',
          [],
          [
            { label: '3/4 ÷ 2/5', value: s14First || '-' },
            { label: '7/6 ÷ 1/3', value: s14Second || '-' },
            { label: 'Alasan', value: s14Reason || '-' },
          ],
        );
      }
      return;
    }

    const concept = reflectionConcept.trim();
    const strategy = reflectionStrategy.trim();
    const conceptSpecific =
      concept.length >= 18 && /bagi|pembagi|unit|ukuran|kebalikan|pecahan/i.test(concept);
    const strategySpecific =
      strategy.length >= 12 &&
      /model|strip|unit|penyamaan|contoh|gambar|strategi/i.test(strategy);

    if (conceptSpecific && strategySpecific) {
      completeStep('Refleksi tersimpan di sesi ini. Misi 3 selesai!');
    } else {
      setS15Scaffold(true);
      recordWrong(
        'Tambahkan aturan yang kamu pahami dan strategi/model yang membantumu. Kamu boleh merevisi tanpa penalti.',
        [],
        [
          { label: 'Aturan pembagian pecahan', value: concept || '-' },
          { label: 'Contoh / model / strategi', value: strategy || '-' },
        ],
      );
    }
  };

  const handleRestart = () => {
    setStepIndex(0);
    setLocked(false);
    setFinished(false);
    setWrongCount(0);
    setFeedback(null);
    setS11Pattern('');
    setS12Equiv('');
    setS12Count('');
    setScaffoldVisible(false);
    setS13Factor('');
    setS13Reason('');
    setS14First('');
    setS14Second('');
    setS14Reason('');
    setS14Scaffold(false);
    setReflectionConcept('');
    setReflectionStrategy('');
    setS15Scaffold(false);
  };

  const progressCount = (() => {
    if (stepIndex === 0) return Number(Boolean(s11Pattern));
    if (stepIndex === 1) return Number(Boolean(s12Equiv)) + Number(Boolean(s12Count));
    if (stepIndex === 2) return Number(Boolean(s13Factor)) + Number(Boolean(s13Reason));
    if (stepIndex === 3) {
      return Number(Boolean(s14First)) + Number(Boolean(s14Second)) + Number(Boolean(s14Reason));
    }
    return (
      Number(reflectionConcept.trim().length >= 5) +
      Number(reflectionStrategy.trim().length >= 5)
    );
  })();

  const renderStage = () => {
    if (stepIndex === 0) {
      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-indigo-200 bg-gradient-to-b from-indigo-50/70 to-sky-50/80 p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold tracking-wider text-indigo-800 uppercase">
              Observatorium Rasio · Perbandingan Unit
            </span>
            <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-indigo-700 shadow-xs">
              Kuantitas sama: 3/4
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-indigo-200 bg-white p-4 shadow-xs">
              <p className="font-display text-base font-extrabold text-slate-900">
                3/4 ÷ 1/4 = 3
              </p>
              <div className="my-2.5">
                <ObservatoryStrip parts={4} filled={3} accentClass="bg-sky-500 border-sky-600" />
              </div>
              <p className="text-xs font-bold text-sky-800">3 unit 1/4</p>
            </div>

            <div className="rounded-2xl border border-indigo-200 bg-white p-4 shadow-xs">
              <p className="font-display text-base font-extrabold text-slate-900">
                3/4 ÷ 1/8 = 6
              </p>
              <div className="my-2.5">
                <ObservatoryStrip
                  parts={8}
                  filled={6}
                  accentClass="bg-violet-500 border-violet-600"
                />
              </div>
              <p className="text-xs font-bold text-violet-800">6 unit 1/8</p>
            </div>
          </div>

          <p className="rounded-xl border border-indigo-100 bg-white/90 px-3.5 py-2.5 text-xs font-medium text-slate-700">
            🔭 Pemandu observatorium: “Perhatikan bahwa ukuran potongan 1/8 lebih kecil daripada 1/4, tetapi jumlah seluruhnya tetap 3/4.”
          </p>
        </div>
      );
    }

    if (stepIndex === 1) {
      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 sm:p-6">
          <div className="rounded-2xl border border-indigo-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-extrabold tracking-wider text-indigo-800 uppercase">
              Menyamakan 3/2 dan 1/4 ke Unit Bersama
            </p>
            <div className="mt-3 flex flex-col gap-3">
              <div>
                <p className="mb-1 text-xs font-bold text-slate-700">Kuantitas: 3/2 (tiga bagian 1/2)</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {[1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="flex h-10 items-center justify-center rounded-xl border border-sky-400 bg-sky-100 font-display text-sm font-extrabold text-sky-900"
                    >
                      1/2
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1 text-xs font-bold text-slate-700">
                  Dinyatakan dalam satuan 1/4:
                </p>
                <div className="grid grid-cols-6 gap-1">
                  {[1, 2, 3, 4, 5, 6].map((idx) => (
                    <div
                      key={idx}
                      className="flex h-10 items-center justify-center rounded-xl border border-violet-400 bg-violet-100 font-display text-xs font-extrabold text-violet-900"
                    >
                      1/4
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {scaffoldVisible && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
              <p className="font-extrabold">Langkah Bantuan:</p>
              <ol className="mt-1.5 list-decimal space-y-1 pl-4">
                <li>
                  <strong>1 · Unit bersama:</strong> gunakan 1/4 sebagai satuan.
                </li>
                <li>
                  <strong>2 · Samakan kuantitas:</strong> 1/2 = 2/4, maka 3/2 = 6/4.
                </li>
                <li>
                  <strong>3 · Hitung unit:</strong> ada 6 unit 1/4 di dalam 3/2.
                </li>
              </ol>
            </div>
          )}
        </div>
      );
    }

    if (stepIndex === 2) {
      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 sm:p-6">
          <div className="rounded-2xl border border-indigo-200 bg-white p-5 text-center shadow-xs">
            <p className="text-xs font-extrabold tracking-wider text-indigo-700 uppercase">
              Hipotesis Aturan Umum
            </p>
            <p className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              a/b ÷ c/d = a/b × {s13Factor || '?'}
            </p>
            <p className="mt-2 text-xs font-medium text-slate-600">
              Syarat: b, c, dan d tidak nol. Tunjukkan alasan dari unit pengukuran, bukan dari hafalan.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-700">
              <strong className="text-slate-900">a/b</strong> adalah kuantitas yang dibagi.
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-700">
              <strong className="text-slate-900">c/d</strong> adalah ukuran satu unit pengukuran.
            </div>
          </div>
        </div>
      );
    }

    if (stepIndex === 3) {
      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 sm:p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-indigo-200 bg-white p-4 shadow-xs">
              <p className="text-xs font-extrabold text-indigo-700 uppercase">Uji Pertama</p>
              <p className="mt-1 font-display text-xl font-extrabold text-slate-900">
                3/4 ÷ 2/5 = {s14First || '?'}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Samakan penyebut menjadi per-20 untuk melihat perbandingan unitnya.
              </p>
            </div>
            <div className="rounded-2xl border border-indigo-200 bg-white p-4 shadow-xs">
              <p className="text-xs font-extrabold text-indigo-700 uppercase">Uji Kedua</p>
              <p className="mt-1 font-display text-xl font-extrabold text-slate-900">
                7/6 ÷ 1/3 = {s14Second || '?'}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Nyatakan 1/3 sebagai 2/6, lalu hitung berapa unit 2/6 dalam 7/6.
              </p>
            </div>
          </div>

          {s14Scaffold && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
              <p className="font-extrabold">Petunjuk model</p>
              <p className="mt-1">
                3/4 = 15/20 dan 2/5 = 8/20. Jadi, 15/8 unit 2/5 termuat di dalam 3/4.
              </p>
            </div>
          )}
        </div>
      );
    }

    // S15 stage visual
    return (
      <div className="flex flex-col gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 sm:p-6">
        <p className="text-xs font-extrabold tracking-wider text-indigo-800 uppercase">
          Catatan Observatorium · Inti Aturan Pembagian
        </p>
        <div className="rounded-2xl border border-indigo-200 bg-white p-4">
          <p className="font-display text-lg font-extrabold text-slate-900">
            a/b ÷ c/d = a/b × d/c
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Aturan ini bukan sekadar hafalan: menyamakan ukuran unit menjelaskan mengapa membagi oleh c/d setara dengan mengalikan oleh d/c.
          </p>
        </div>

        {s15Scaffold && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
            <p className="font-extrabold">Contoh kalimat bantu</p>
            <p className="mt-1">
              “Pembagian pecahan mencari berapa unit pembagi yang termuat. Menyamakan unit membantu saya memahami mengapa ...”
            </p>
            <p className="mt-1">“Model yang paling membantu saya adalah ... karena ...”</p>
          </div>
        )}
      </div>
    );
  };

  const renderPanelExtras = () => {
    if (stepIndex === 0) {
      return (
        <div className="flex flex-col gap-3">
          <p className="text-xs font-semibold text-slate-600">
            Perhatikan model. Apa yang berubah ketika unit pengukuran mengecil?
          </p>
          <label className="flex flex-col gap-1.5 text-xs font-bold text-slate-700">
            <span>Pilih pola yang kamu amati</span>
            <select
              disabled={locked}
              value={s11Pattern}
              onChange={(e) => {
                play('click');
                setS11Pattern(e.target.value);
                setFeedback(null);
              }}
              className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="">Pilih kesimpulan…</option>
              <option value="same">Unit lebih kecil tidak mengubah banyak unit.</option>
              <option value="more">Unit lebih kecil membuat lebih banyak unit muat.</option>
              <option value="less">Unit lebih kecil membuat lebih sedikit unit muat.</option>
            </select>
          </label>
        </div>
      );
    }

    if (stepIndex === 1) {
      return (
        <div className="flex flex-col gap-3">
          <p className="text-xs font-semibold text-slate-600">
            Samakan unit terlebih dahulu, lalu hitung banyaknya unit 1/4.
          </p>
          <label className="flex flex-col gap-1.5 text-xs font-bold text-slate-700">
            <span>3/2 = ?</span>
            <select
              disabled={locked}
              value={s12Equiv}
              aria-label="Pilih pecahan setara"
              onChange={(e) => {
                play('click');
                setS12Equiv(e.target.value);
                setFeedback(null);
              }}
              className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="">?</option>
              <option value="3/4">3/4</option>
              <option value="6/4">6/4</option>
              <option value="6/2">6/2</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-bold text-slate-700">
            <span>Banyak unit 1/4 yang termuat</span>
            <select
              disabled={locked}
              value={s12Count}
              onChange={(e) => {
                play('click');
                setS12Count(e.target.value);
                setFeedback(null);
              }}
              className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="">Pilih…</option>
              <option value="3">3</option>
              <option value="4">4</option>
              <option value="6">6</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => {
              play('hint');
              setScaffoldVisible((prev) => !prev);
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-100"
          >
            <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {scaffoldVisible ? 'Sembunyikan langkah bantuan' : 'Tampilkan langkah bantuan'}
            </span>
          </button>
        </div>
      );
    }

    if (stepIndex === 2) {
      return (
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5 text-xs font-bold text-slate-700">
            <span>Operasi pengganti pembagian</span>
            <select
              disabled={locked}
              value={s13Factor}
              onChange={(e) => {
                play('click');
                setS13Factor(e.target.value);
                setFeedback(null);
              }}
              className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="">Pilih faktor…</option>
              <option value="c/d">c/d</option>
              <option value="d/c">d/c</option>
              <option value="b/a">b/a</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-bold text-slate-700">
            <span>Alasan yang menghubungkan dugaan dengan model</span>
            <select
              disabled={locked}
              value={s13Reason}
              onChange={(e) => {
                play('click');
                setS13Reason(e.target.value);
                setFeedback(null);
              }}
              className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="">Pilih alasan…</option>
              <option value="memorize">Karena aturan ini hanya perlu dihafal.</option>
              <option value="unit">
                Penyamaan unit menjelaskan mengapa ukuran pembagi dibalik menjadi faktor pengali.
              </option>
            </select>
          </label>
        </div>
      );
    }

    if (stepIndex === 3) {
      return (
        <div className="flex flex-col gap-3">
          <p className="text-xs font-semibold text-slate-600">
            Uji hipotesis pada contoh baru. Hasil benar perlu didukung alasan dari model.
          </p>
          <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
            <span>3/4 ÷ 2/5</span>
            <select
              disabled={locked}
              value={s14First}
              onChange={(e) => {
                play('click');
                setS14First(e.target.value);
                setFeedback(null);
              }}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="">Pilih hasil…</option>
              <option value="6/20">6/20</option>
              <option value="15/8">15/8</option>
              <option value="8/15">8/15</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
            <span>7/6 ÷ 1/3</span>
            <select
              disabled={locked}
              value={s14Second}
              onChange={(e) => {
                play('click');
                setS14Second(e.target.value);
                setFeedback(null);
              }}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="">Pilih hasil…</option>
              <option value="7/18">7/18</option>
              <option value="7/2">7/2</option>
              <option value="7/6">7/6</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
            <span>Mengapa hasilnya masuk akal?</span>
            <select
              disabled={locked}
              value={s14Reason}
              onChange={(e) => {
                play('click');
                setS14Reason(e.target.value);
                setFeedback(null);
              }}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="">Pilih alasan…</option>
              <option value="guess">Karena hasil pembagian selalu lebih kecil.</option>
              <option value="unit">
                Unit bersama menunjukkan berapa banyak ukuran pembagi yang termuat.
              </option>
            </select>
          </label>
        </div>
      );
    }

    // S15 panel extras
    return (
      <div className="flex flex-col gap-3">
        <p className="text-xs font-semibold text-slate-600">
          Ceritakan aturan yang kamu temukan dan strategi yang membantumu memahaminya.
        </p>
        <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
          <span>Apa aturan pembagian pecahan dan mengapa aturan itu masuk akal?</span>
          <textarea
            rows={3}
            maxLength={500}
            disabled={locked}
            value={reflectionConcept}
            onChange={(e) => {
              setReflectionConcept(e.target.value);
              setFeedback(null);
            }}
            placeholder="Jelaskan dengan kata-katamu sendiri."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
          <span>Contoh, model, atau strategi apa yang membantumu?</span>
          <textarea
            rows={3}
            maxLength={500}
            disabled={locked}
            value={reflectionStrategy}
            onChange={(e) => {
              setReflectionStrategy(e.target.value);
              setFeedback(null);
            }}
            placeholder="Ceritakan bagian yang membantu atau yang masih membingungkan."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
          />
        </label>
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE 2 • MISI 3"
      missionTitle="The Observatory of Infinite Ratios"
      missionSubtitle="Amati pola pengukuran, samakan unit, dan jelaskan aturan pembagian pecahan."
      stageLabel="THE OBSERVATORY OF INFINITE RATIOS"
      stageTip={locked ? 'Tahap selesai' : step.overlay}
      stageFooter="🔭 Pembagian sebagai pengukuran: berapa banyak unit yang termuat?"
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
          ? 'Kembali ke peta episode'
          : locked
            ? stepIndex === STEPS.length - 1
              ? 'Kembali ke peta episode'
              : 'Lanjutkan misi'
            : stepIndex === 4
              ? 'Selesaikan refleksi'
              : 'Periksa jawaban'
      }
      onAction={handleAction}
      onRestart={handleRestart}
      onBackToMap={onBackToMap}
      showBackToMapButton={finished || (locked && stepIndex === STEPS.length - 1)}
      tinyNote={
        locked
          ? 'Tahap ini selesai. Kamu dapat meninjau tahap sebelumnya atau melanjutkan.'
          : 'Coba lagi tanpa penalti; petunjuk tersedia di panel aktivitas.'
      }
      stageContent={renderStage()}
      panelExtras={
        <div className="flex flex-col gap-3">
          {renderPanelExtras()}
          {stepIndex < 4 && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-3.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Kemajuan</span>
                <span className="tabular-nums text-sky-700">
                  {progressCount} / {step.total}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-sky-500 transition-all duration-300"
                  style={{ width: `${Math.min(100, (progressCount / step.total) * 100)}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-600">
                {locked ? 'Tahap ini sudah selesai.' : 'Kamu boleh mencoba lagi tanpa penalti.'}
              </p>
            </div>
          )}
        </div>
      }
    />
  );
}
