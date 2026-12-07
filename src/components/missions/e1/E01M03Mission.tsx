import { useState } from 'react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from './MissionShell';

interface E01M03MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
}

interface FieldSpec {
  key: string;
  label: string;
  singleLine?: boolean;
}

const SCENES = [
  {
    id: 'S11',
    variant: 'A',
    label: 'AMATI TIGA POLA',
    title: 'Apa yang kamu temukan?',
    description:
      'Amati Pola A, B, dan C. Perhatikan jumlah seluruh petak, dua bagian berwarna, dan bagian yang menjadi irisan.',
    prompt: 'Amati seluruh bagian, dua pilihan, dan irisan.',
    type: 'observe' as const,
    action: 'Amati Pola B lebih dekat',
  },
  {
    id: 'S11',
    variant: 'B',
    label: 'FOKUS POLA B',
    title: 'Bagaimana Pola B terbentuk?',
    description:
      'Hitung semua petak pada kisi. Lalu hitung petak kuning, petak ungu, dan petak yang merupakan irisan kedua warna.',
    prompt: 'Periksa jumlah petak dan irisan pada Pola B.',
    type: 'observe' as const,
    action: 'Lanjut ke hipotesis',
  },
  {
    id: 'S12',
    variant: 'A',
    label: 'BANGUN HIPOTESIS',
    title: 'Pilih dugaan yang paling sesuai',
    description:
      'Pilih aturan yang menurutmu dapat menjelaskan hubungan pembilang, penyebut, dan hasil perkalian pecahan.',
    prompt: 'Pilih satu dugaan pada gambar.',
    type: 'choice' as const,
    choices: [
      { label: 'A. Pembilang dikalikan pembilang', value: 'numerators' },
      { label: 'B. Penyebut selalu dijumlahkan', value: 'denominators-added' },
      { label: 'C. Hasil selalu lebih besar', value: 'product-larger' },
    ],
    correct: 'numerators',
    action: 'Periksa dugaan',
    success:
      'Dugaan A paling sesuai. Pada hipotesis lengkap, pembilang dikalikan dengan pembilang dan penyebut dengan penyebut.',
  },
  {
    id: 'S12',
    variant: 'B',
    label: 'JURNAL HIPOTESIS',
    title: 'Tuliskan hipotesismu',
    description:
      'Rumuskan dengan kata-katamu sendiri aturan perkalian pembilang dan penyebut berdasarkan pola yang diamati.',
    prompt: 'Lengkapi jurnal hipotesis pada gambar.',
    type: 'text' as const,
    fields: [{ key: 'hypothesis', label: 'Tuliskan hipotesismu' }] as FieldSpec[],
    action: 'Simpan hipotesis',
    success: 'Hipotesismu tersimpan. Sekarang uji aturan itu dengan pola baru.',
  },
  {
    id: 'S13',
    variant: 'A',
    label: 'UJI ATURAN BARU',
    title: 'Prediksi hasil perkalian',
    description:
      'Gunakan model petak untuk memprediksi hasil 3/4 × 1/2. Masukkan pecahan hasilnya dalam bentuk pembilang/penyebut.',
    prompt: 'Masukkan prediksi hasil pada kotak ungu.',
    type: 'answer' as const,
    field: { key: 'prediction', label: 'Prediksi hasil 3/4 dikali 1/2' },
    correct: '3/8',
    action: 'Periksa prediksi',
    success:
      'Prediksi tepat. Model menunjukkan 3 petak irisan dari 8 petak yang sama besar.',
  },
  {
    id: 'S13',
    variant: 'B',
    label: 'PREDIKSI DAN VERIFIKASI',
    title: 'Cocokkan prediksi dengan model',
    description:
      'Periksa hasil prediksimu dengan model setelah diuji. Tiga dari delapan petak menjadi irisan.',
    prompt: 'Amati model verifikasi untuk 3/4 × 1/2.',
    type: 'verify' as const,
    action: 'Lanjut ke alasan',
  },
  {
    id: 'S14',
    variant: 'A',
    label: 'MENGAPA ALGORITMA BEKERJA?',
    title: 'Hubungkan model dengan simbol',
    description:
      'Pada model, tiga dari empat kolom dan satu dari dua baris membentuk irisan 3 dari 8 petak. Jelaskan hubungan pola itu dengan perkalian pecahan.',
    prompt: 'Tuliskan hubungan model dan simbol dengan kata-katamu.',
    type: 'panel-text' as const,
    field: { key: 'modelReason', label: 'Jelaskan hubungan model visual dan simbol perkalian' },
    action: 'Simpan penjelasan',
    success: 'Penjelasan tersimpan. Lanjutkan untuk memeriksa peran penyebut.',
  },
  {
    id: 'S14',
    variant: 'B',
    label: 'BANGUN ALASAN',
    title: 'Mengapa penyebut dikalikan?',
    description:
      'Perhatikan tahap bagian pertama, bagian kedua, lalu hasil irisan. Jelaskan mengapa jumlah seluruh petak pada model adalah hasil perkalian penyebut.',
    prompt: 'Jelaskan alasanmu pada gambar.',
    type: 'panel-text' as const,
    field: { key: 'denominatorReason', label: 'Mengapa penyebut pecahan dikalikan?' },
    action: 'Simpan alasan',
    success: 'Alasan tersimpan. Saatnya merefleksikan aturan yang kamu temukan.',
  },
  {
    id: 'S15',
    variant: 'A',
    label: 'REFLEKSI MISI 3',
    title: 'Apa yang kamu pelajari?',
    description:
      'Refleksikan aturan yang ditemukan, alasan aturan itu berlaku, dan perasaanmu saat belajar.',
    prompt: 'Isi tiga bagian refleksi pada gambar.',
    type: 'text' as const,
    fields: [
      { key: 'ruleReflection', label: 'Aturan perkalian pecahan yang ditemukan' },
      { key: 'reasonReflection', label: 'Mengapa aturan itu berlaku' },
      { key: 'feelingReflection', label: 'Perasaan saat belajar' },
    ] as FieldSpec[],
    action: 'Simpan refleksi',
    success: 'Refleksi tersimpan. Lengkapi jurnal pemahaman di layar terakhir.',
  },
  {
    id: 'S15',
    variant: 'B',
    label: 'JURNAL PEMAHAMAN',
    title: 'Selesaikan jurnal pemahaman',
    description:
      'Tuliskan penjelasan singkat tentang aturan yang dipahami, bantuan yang berguna, dan pertanyaan yang masih kamu miliki.',
    prompt: 'Lengkapi jurnal pemahaman pada gambar.',
    type: 'text' as const,
    fields: [
      { key: 'understandingJournal', label: 'Tuliskan penjelasanmu' },
      { key: 'patternJournal', label: 'Pola yang dipahami', singleLine: true },
      { key: 'helpJournal', label: 'Bantuan yang berguna', singleLine: true },
      { key: 'questionJournal', label: 'Pertanyaan berikutnya', singleLine: true },
    ] as FieldSpec[],
    action: 'Selesaikan misi',
    final: true,
    success: 'Refleksi tersimpan. Kamu berhasil menyelesaikan Misi 3!',
  },
] as const;

function normalizeFraction(value: string): string {
  return value.replace(/\s+/g, '').replace(':', '/');
}

function PatternGrid({
  cols,
  rows,
  activeCols,
  activeRows,
  title,
  formula,
  highlightOverlap = true,
}: {
  cols: number;
  rows: number;
  activeCols: number;
  activeRows: number;
  title: string;
  formula: string;
  highlightOverlap?: boolean;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-amber-200 bg-amber-50/60 p-3 text-center">
      <p className="font-display text-xs font-extrabold text-amber-900 uppercase">{title}</p>
      <div
        className="mt-2 grid gap-1 rounded-xl bg-slate-800/10 p-1.5"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          width: `${Math.min(160, cols * 34)}px`,
        }}
      >
        {Array.from({ length: rows * cols }, (_, idx) => {
          const r = Math.floor(idx / cols);
          const c = idx % cols;
          const inCol = c < activeCols;
          const inRow = r < activeRows;
          const isOverlap = inCol && inRow;

          let color = 'bg-white border-slate-300';
          if (highlightOverlap && isOverlap) {
            color = 'bg-emerald-500 border-emerald-700';
          } else if (inCol) {
            color = 'bg-amber-300 border-amber-500';
          } else if (inRow) {
            color = 'bg-violet-400 border-violet-600';
          }

          return <div key={idx} className={`h-7 rounded border-2 ${color}`} />;
        })}
      </div>
      <p className="tabular-nums font-display mt-2 text-sm font-extrabold text-slate-900">
        {formula}
      </p>
    </div>
  );
}

export function E01M03Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
}: E01M03MissionProps) {
  const { play } = useGameAudio();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [selectedChoice, setSelectedChoice] = useState('');
  const [locked, setLocked] = useState(false);
  const [finished, setFinished] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  const scene = SCENES[sceneIndex];

  const setField = (key: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const requiredFieldsComplete = (): boolean => {
    if (scene.type === 'choice') return Boolean(selectedChoice);
    if (scene.type === 'answer') return Boolean((answers[scene.field.key] || '').trim());
    if (scene.type === 'panel-text') return (answers[scene.field.key] || '').trim().length >= 3;
    if (scene.type === 'text') {
      return scene.fields.every((f) => (answers[f.key] || '').trim().length >= 3);
    }
    return true;
  };

  const advance = () => {
    if (sceneIndex === SCENES.length - 1) {
      setFinished(true);
      play('complete');
      const score = Math.max(70, 100 - wrongCount * 5);
      onComplete(
        score,
        `Menemukan aturan perkalian pecahan (pembilang × pembilang, penyebut × penyebut) dan menguji 3/4 × 1/2 = 3/8. Hipotesis: "${(answers.hypothesis || '').trim()}"`,
        ['Mengamati pola perkalian pecahan', 'Merumuskan aturan pembilang dan penyebut', 'Membuktikan 3/4 × 1/2 = 3/8'],
      );
    } else {
      play('whoosh');
      setSceneIndex((prev) => prev + 1);
    }
    setSelectedChoice('');
    setLocked(false);
    setFeedback(null);
  };

  const handleAction = () => {
    if (finished) {
      onBackToMap();
      return;
    }

    if (locked) {
      advance();
      return;
    }

    if (scene.type === 'observe' || scene.type === 'verify') {
      advance();
      return;
    }

    if (!requiredFieldsComplete()) return;

    if (scene.type === 'choice' && selectedChoice !== scene.correct) {
      const msg = 'Belum tepat. Pilih dugaan yang menjelaskan cara mengalikan pembilang.';
      play('wrong');
      setFeedback({ message: msg, isSuccess: false });
      setWrongCount((c) => c + 1);
      onRecordWrong({
        step: `${scene.id} · ${scene.label}`,
        prompt: scene.title,
        outcome: 'salah',
        feedback: msg,
        answer: { selected: [selectedChoice], fields: [] },
      });
      return;
    }

    if (
      scene.type === 'answer' &&
      normalizeFraction(answers[scene.field.key] || '') !== scene.correct
    ) {
      const msg =
        'Prediksi belum tepat. Hitung hasil perkalian pembilang dan penyebut pada model.';
      play('wrong');
      setFeedback({ message: msg, isSuccess: false });
      setWrongCount((c) => c + 1);
      onRecordWrong({
        step: `${scene.id} · ${scene.label}`,
        prompt: scene.title,
        outcome: 'salah',
        feedback: msg,
        answer: {
          selected: [],
          fields: [{ label: scene.field.label, value: answers[scene.field.key] || '' }],
        },
      });
      return;
    }

    setLocked(true);
    play('correct');
    setFeedback({
      message: scene.success || 'Refleksi tersimpan. Kamu berhasil menyelesaikan Misi 3!',
      isSuccess: true,
    });
  };

  const handleRestart = () => {
    setSceneIndex(0);
    setAnswers({});
    setSelectedChoice('');
    setLocked(false);
    setFinished(false);
    setWrongCount(0);
    setFeedback(null);
  };

  const renderStage = () => {
    if (finished) {
      return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-sky-50 p-6 text-center">
          <span className="text-4xl" aria-hidden="true">🏛️</span>
          <h4 className="font-display mt-2 text-xl font-extrabold text-slate-900">
            Aturan Kuno Terpecahkan!
          </h4>
          <p className="tabular-nums mt-1 text-sm font-bold text-emerald-700">
            (a / b) × (c / d) = (a × c) / (b × d)
          </p>
        </div>
      );
    }

    if (scene.id === 'S11' && scene.variant === 'A') {
      return (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <PatternGrid cols={3} rows={2} activeCols={1} activeRows={1} title="Pola A" formula="1/3 × 1/2 = 1/6" />
            <PatternGrid cols={4} rows={3} activeCols={3} activeRows={2} title="Pola B" formula="3/4 × 2/3 = 6/12" />
            <PatternGrid cols={5} rows={2} activeCols={3} activeRows={1} title="Pola C" formula="3/5 × 1/2 = 3/10" />
          </div>
          <p className="text-center text-xs font-medium text-slate-600">
            Kuning = bagian kolom · Ungu = bagian baris · Hijau = irisan kedua warna
          </p>
        </div>
      );
    }

    if (scene.id === 'S11' && scene.variant === 'B') {
      return (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
          <PatternGrid cols={4} rows={3} activeCols={3} activeRows={2} title="Fokus Pola B" formula="3/4 × 2/3 = 6/12" />
          <div className="grid w-full max-w-md grid-cols-3 gap-2 text-center text-xs font-bold">
            <div className="rounded-xl bg-white p-2 text-slate-800 border border-slate-200">
              Total Petak: <span className="tabular-nums text-sky-700">12</span>
            </div>
            <div className="rounded-xl bg-white p-2 text-slate-800 border border-slate-200">
              Kolom × Baris: <span className="tabular-nums text-amber-700">3 × 2</span>
            </div>
            <div className="rounded-xl bg-white p-2 text-slate-800 border border-slate-200">
              Irisan: <span className="tabular-nums text-emerald-700">6 dari 12</span>
            </div>
          </div>
        </div>
      );
    }

    if (scene.id === 'S12' && scene.variant === 'A') {
      return (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
          <p className="text-xs font-bold text-amber-900 uppercase">Prasasti Hipotesis</p>
          {scene.choices.map((choice) => {
            const isPicked = selectedChoice === choice.value;
            return (
              <button
                key={choice.value}
                type="button"
                disabled={locked}
                onClick={() => {
                  play('click');
                  setSelectedChoice(choice.value);
                  setFeedback(null);
                }}
                aria-pressed={isPicked}
                className={`min-h-[50px] w-full rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition-all ${
                  locked && choice.value === scene.correct
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : isPicked
                      ? 'border-sky-500 bg-sky-50 text-sky-950 ring-2 ring-sky-200'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-amber-400'
                }`}
              >
                {choice.label}
              </button>
            );
          })}
        </div>
      );
    }

    if (scene.id === 'S12' && scene.variant === 'B') {
      return (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <p className="font-display text-sm font-extrabold text-amber-950">Jurnal Hipotesis</p>
          <p className="mt-1 text-xs text-slate-600">
            Dari Pola A (1/3 × 1/2 = 1/6), Pola B (3/4 × 2/3 = 6/12), dan Pola C (3/5 × 1/2 = 3/10):
          </p>
          <textarea
            rows={4}
            maxLength={280}
            disabled={locked}
            value={answers.hypothesis || ''}
            onChange={(e) => setField('hypothesis', e.target.value)}
            aria-label="Tuliskan hipotesismu"
            placeholder="Tuliskan aturan perkalian pembilang dan penyebut menurut pengamatanmu…"
            className="mt-3 w-full rounded-xl border border-amber-300 bg-white p-3 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
          />
        </div>
      );
    }

    if (scene.id === 'S13') {
      const isVerify = scene.variant === 'B';
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-violet-200 bg-violet-50/50 p-4 sm:p-5">
          <PatternGrid
            cols={4}
            rows={2}
            activeCols={3}
            activeRows={1}
            title={isVerify ? 'Verifikasi Model 3/4 × 1/2' : 'Uji Aturan Baru'}
            formula={isVerify || locked ? '3/4 × 1/2 = 3/8' : '3/4 × 1/2 = ?'}
          />

          {!isVerify ? (
            <div className="flex flex-col items-center gap-2">
              <label htmlFor="m3-prediction" className="text-xs font-bold text-slate-700">
                Masukkan prediksi hasil (contoh format: 3/8)
              </label>
              <input
                id="m3-prediction"
                type="text"
                autoComplete="off"
                maxLength={12}
                disabled={locked}
                value={answers.prediction || ''}
                onChange={(e) => setField('prediction', e.target.value)}
                placeholder="a/b"
                className="tabular-nums h-12 w-32 rounded-xl border-2 border-violet-400 bg-white text-center font-display text-xl font-extrabold text-slate-900 outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-300"
              />
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-center">
              <p className="tabular-nums font-display text-xl font-extrabold text-emerald-800">
                Hasil Terbukti: 3/8
              </p>
              <p className="text-xs text-emerald-900">
                3 petak irisan dari total 8 petak sama besar.
              </p>
            </div>
          )}
        </div>
      );
    }

    if (scene.id === 'S14') {
      const isDenominator = scene.variant === 'B';
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-sky-200 bg-sky-50/60 p-4 sm:p-5">
          {!isDenominator ? (
            <>
              <PatternGrid cols={4} rows={2} activeCols={3} activeRows={1} title="Model & Simbol" formula="3/4 × 1/2 = (3 × 1) / (4 × 2) = 3/8" />
              <p className="text-center text-xs font-medium text-slate-600">
                3 dari 4 kolom dan 1 dari 2 baris menghasilkan 3 irisan dari 8 petak.
              </p>
            </>
          ) : (
            <div className="grid w-full grid-cols-3 gap-2 text-center text-xs font-bold">
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3">
                <p className="text-amber-800">Tahap 1</p>
                <p className="mt-1 text-sm text-slate-900">4 kolom</p>
              </div>
              <div className="rounded-2xl border border-violet-200 bg-violet-50 p-3">
                <p className="text-violet-800">Tahap 2</p>
                <p className="mt-1 text-sm text-slate-900">2 baris</p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3">
                <p className="text-emerald-800">Keseluruhan</p>
                <p className="tabular-nums mt-1 text-sm text-slate-900">4 × 2 = 8 petak</p>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (scene.id === 'S15' && scene.variant === 'A') {
      return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {scene.fields.map((field) => (
            <div key={field.key} className="rounded-2xl border border-violet-200 bg-violet-50/60 p-3.5">
              <label htmlFor={`m3-${field.key}`} className="block text-xs font-extrabold text-violet-900">
                {field.label}
              </label>
              <textarea
                id={`m3-${field.key}`}
                rows={4}
                maxLength={280}
                disabled={locked}
                value={answers[field.key] || ''}
                onChange={(e) => setField(field.key, e.target.value)}
                className="mt-2 w-full rounded-xl border border-violet-200 bg-white p-2.5 text-sm text-slate-900 outline-none focus:border-violet-500"
              />
            </div>
          ))}
        </div>
      );
    }

    // S15 B Jurnal Pemahaman
    return (
      <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
        {scene.fields.map((field) => (
          <div key={field.key}>
            <label htmlFor={`m3-${field.key}`} className="block text-xs font-extrabold text-amber-950">
              {field.label}
            </label>
            {field.singleLine ? (
              <input
                id={`m3-${field.key}`}
                type="text"
                maxLength={280}
                disabled={locked}
                value={answers[field.key] || ''}
                onChange={(e) => setField(field.key, e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-amber-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sky-500"
              />
            ) : (
              <textarea
                id={`m3-${field.key}`}
                rows={3}
                maxLength={280}
                disabled={locked}
                value={answers[field.key] || ''}
                onChange={(e) => setField(field.key, e.target.value)}
                className="mt-1 w-full rounded-xl border border-amber-300 bg-white p-3 text-sm text-slate-900 outline-none focus:border-sky-500"
              />
            )}
          </div>
        ))}
      </div>
    );
  };

  const panelExtras = (
    <div className="flex flex-col gap-3">
      {scene.type === 'panel-text' && !finished && (
        <div>
          <label htmlFor={`m3-panel-${scene.field.key}`} className="block text-xs font-bold text-slate-700">
            {scene.field.label}
          </label>
          <textarea
            id={`m3-panel-${scene.field.key}`}
            rows={4}
            maxLength={280}
            disabled={locked}
            value={answers[scene.field.key] || ''}
            onChange={(e) => setField(scene.field.key, e.target.value)}
            placeholder="Tuliskan penjelasanmu di sini…"
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/70 p-3 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20"
          />
        </div>
      )}

      {scene.type !== 'observe' && scene.type !== 'verify' && !finished && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs">
          <div className="flex items-center justify-between font-bold text-slate-700">
            <span>{scene.type === 'choice' ? 'Dugaanmu' : 'Jawaban tersimpan'}</span>
            <span>
              {scene.type === 'choice'
                ? scene.choices.find((c) => c.value === selectedChoice)?.label || 'Belum dipilih'
                : locked
                  ? '✓'
                  : ''}
            </span>
          </div>
          <p className="mt-1 text-slate-600">
            {locked
              ? 'Jawaban tersimpan. Lanjutkan ke tahap berikutnya.'
              : scene.type === 'choice'
                ? 'Pilih satu dugaan pada gambar.'
                : scene.type === 'answer'
                  ? 'Masukkan hasil sebagai pecahan, misalnya 3/8.'
                  : 'Isi bagian yang diminta pada layar.'}
          </p>
        </div>
      )}
    </div>
  );

  const actionLabel = finished
    ? 'Kembali ke peta misi'
    : locked
      ? 'final' in scene && scene.final
        ? 'Selesaikan misi'
        : 'Lanjutkan'
      : scene.action;

  const actionDisabled =
    !finished &&
    !locked &&
    scene.type !== 'observe' &&
    scene.type !== 'verify' &&
    !requiredFieldsComplete();

  return (
    <MissionShell
      missionBadge="EPISODE 1 · MISI 3"
      missionTitle="Hall of Ancient Patterns"
      missionSubtitle="Temukan aturan perkalian pecahan lewat pola, hipotesis, dan pembuktian visual."
      stageLabel="HALL OF ANCIENT PATTERNS"
      stageTip={finished ? 'Misi berhasil diselesaikan' : scene.prompt}
      stageFooter="Model visual dan irisan pecahan"
      sceneLabel={`${scene.id} · ${scene.label}`}
      progressLabel={finished ? 'Selesai' : `${sceneIndex + 1} dari ${SCENES.length}`}
      progressPercent={finished ? 100 : ((sceneIndex + 1) / SCENES.length) * 100}
      sceneIcon={finished ? '🏆' : scene.id === 'S11' ? '🔎' : scene.id === 'S15' ? '🌟' : '🧩'}
      kicker={finished ? 'MISI SELESAI' : `MISI 3 · ${scene.id} ${scene.variant}`}
      title={finished ? 'Penjaga pola pecahan!' : scene.title}
      description={
        finished
          ? 'Kamu telah mengamati pola, menyusun hipotesis, menguji perkalian pecahan, dan menjelaskan alasanmu.'
          : scene.description
      }
      feedback={feedback}
      actionLabel={actionLabel}
      actionDisabled={actionDisabled}
      onAction={handleAction}
      onRestart={handleRestart}
      onBackToMap={onBackToMap}
      showBackToMapButton={finished}
      tinyNote={
        finished
          ? 'Kembali ke peta untuk memilih misi lainnya.'
          : locked
            ? 'Periksa jawaban dan lanjutkan jika sudah siap.'
            : scene.type === 'observe' || scene.type === 'verify'
              ? 'Lanjutkan saat kamu siap.'
              : 'Jawaban bisa diperbaiki jika belum tepat.'
      }
      stageContent={renderStage()}
      panelExtras={panelExtras}
    />
  );
}
