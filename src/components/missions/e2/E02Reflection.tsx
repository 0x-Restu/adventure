import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, RotateCcw, Sparkles } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';

const STORAGE_KEY = 'fractionAdventure.episode2.reflection.v1';

interface Reflection2Answers {
  concept: string;
  conceptMeaning: string;
  conflict: string;
  conflictReason: string;
  representation: string;
  representationReason: string;
  reciprocal: string;
  algorithmReason: string;
  contexts: string[];
  contextExample: string;
  strategy: string;
  strategyExample: string;
  emotion: string;
  affectiveNote: string;
  confidence: string;
  confidenceNote: string;
  completed: boolean;
}

const DEFAULT_ANSWERS: Reflection2Answers = {
  concept: '',
  conceptMeaning: '',
  conflict: '',
  conflictReason: '',
  representation: '',
  representationReason: '',
  reciprocal: '',
  algorithmReason: '',
  contexts: [],
  contextExample: '',
  strategy: '',
  strategyExample: '',
  emotion: '',
  affectiveNote: '',
  confidence: '',
  confidenceNote: '',
  completed: false,
};

const STEPS = [
  { id: 'S21', title: 'Reflection Orientation' },
  { id: 'S22', title: 'Concept Reflection' },
  { id: 'S23', title: 'Conflict Reflection' },
  { id: 'S24', title: 'Representation Reflection' },
  { id: 'S25', title: 'Algorithm Reflection' },
  { id: 'S26', title: 'Context Reflection' },
  { id: 'S27', title: 'Strategy Reflection' },
  { id: 'S28', title: 'Affective Reflection' },
  { id: 'S29', title: 'Confidence Check' },
  { id: 'S30', title: 'Episode Completion' },
] as const;

const NARRATIONS: Record<(typeof STEPS)[number]['id'], string> = {
  S21: 'Selamat datang kembali. Ingat perjalananmu memahami pembagian pecahan di Episode 2.',
  S22: 'Ceritakan makna pembagian sebagai pengukuran dengan bahasamu sendiri.',
  S23: 'Periksa ukuran unit pembagi. Unit yang lebih kecil dapat termuat lebih banyak kali.',
  S24: 'Pilih representasi yang paling membantumu melihat banyaknya unit yang termuat.',
  S25: 'Aturan kebalikan tetap perlu dijelaskan melalui hubungan antarunit.',
  S26: 'Hubungkan pembagian pecahan dengan situasi nyata yang kamu pahami.',
  S27: 'Pikirkan strategi yang paling membantumu menyelesaikan tantangan.',
  S28: 'Refleksikan perasaanmu selama belajar; tidak ada jawaban perasaan yang salah.',
  S29: 'Pilih tingkat keyakinanmu dengan jujur.',
  S30: 'Perjalanan Episode 2 selesai. Lihat kembali hal penting yang sudah kamu pelajari.',
};

interface E02ReflectionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
}

function loadSavedAnswers(): { data: Reflection2Answers; notice: string } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { data: { ...DEFAULT_ANSWERS }, notice: '' };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new TypeError('Reflection data must be an object');
    }
    const restored: Reflection2Answers = { ...DEFAULT_ANSWERS, ...parsed };
    if (!Array.isArray(restored.contexts)) restored.contexts = [];
    return { data: restored, notice: '' };
  } catch {
    return {
      data: { ...DEFAULT_ANSWERS },
      notice: 'Jawaban tersimpan tidak dapat dibaca. Refleksi baru dimulai.',
    };
  }
}

function QuarterUnitSvg() {
  return (
    <svg viewBox="0 0 240 42" className="h-10 w-full max-w-[240px]" aria-label="Model unit berukuran satu per empat">
      {[0, 1, 2, 3].map((idx) => (
        <g key={idx}>
          <rect
            x={idx * 58 + 4}
            y={4}
            width={54}
            height={34}
            rx={6}
            fill={idx < 3 ? '#0284c7' : '#f1f5f9'}
            stroke={idx < 3 ? '#0369a1' : '#cbd5e1'}
            strokeWidth={1.5}
          />
          <text
            x={idx * 58 + 31}
            y={25}
            textAnchor="middle"
            fontSize="12"
            fontWeight="800"
            fill={idx < 3 ? '#ffffff' : '#64748b'}
          >
            1/4
          </text>
        </g>
      ))}
    </svg>
  );
}

export function E02Reflection({
  onComplete,
  onRecordWrong,
  onBackToMap,
}: E02ReflectionProps) {
  const { play, setTheme } = useGameAudio();

  const initial = loadSavedAnswers();
  const [answers, setAnswers] = useState<Reflection2Answers>(initial.data);
  const [stepIndex, setStepIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState(initial.notice);
  const [statusSuccess, setStatusSuccess] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);

  useEffect(() => {
    setTheme('calm');
    return () => {
      setTheme('adventure');
    };
  }, [setTheme]);

  const step = STEPS[stepIndex];

  const persistAnswers = (next: Reflection2Answers) => {
    setAnswers(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setStatusMessage(
        'Penyimpanan tidak tersedia; jawaban hanya tersimpan selama halaman ini terbuka.',
      );
      setStatusSuccess(false);
    }
  };

  const updateField = <K extends keyof Reflection2Answers>(
    key: K,
    value: Reflection2Answers[K],
  ) => {
    persistAnswers({ ...answers, [key]: value });
    setStatusMessage('');
    setStatusSuccess(false);
  };

  const toggleContext = (val: string) => {
    play('click');
    const exists = answers.contexts.includes(val);
    const next = exists
      ? answers.contexts.filter((item) => item !== val)
      : [...answers.contexts, val];
    updateField('contexts', next);
  };

  const canContinue = (): boolean => {
    switch (step.id) {
      case 'S21':
        return true;
      case 'S22':
        return answers.conceptMeaning === 'measurement' && answers.concept.trim().length >= 12;
      case 'S23':
        return answers.conflict === 'smaller-unit' && answers.conflictReason.trim().length >= 12;
      case 'S24':
        return Boolean(answers.representation) && answers.representationReason.trim().length >= 8;
      case 'S25':
        return answers.reciprocal === '2/1' && answers.algorithmReason.trim().length >= 8;
      case 'S26':
        return (
          (answers.contexts.includes('rice-packets') ||
            answers.contexts.includes('measure-length')) &&
          !answers.contexts.includes('pages-time') &&
          answers.contextExample.trim().length >= 8
        );
      case 'S27':
        return Boolean(answers.strategy) && answers.strategyExample.trim().length >= 8;
      case 'S28':
        return Boolean(answers.emotion) && answers.affectiveNote.trim().length >= 5;
      case 'S29':
        return Boolean(answers.confidence);
      case 'S30':
        return true;
      default:
        return false;
    }
  };

  const goNext = () => {
    if (!canContinue()) {
      const hasWrongConcept =
        (step.id === 'S22' && Boolean(answers.conceptMeaning) && answers.conceptMeaning !== 'measurement') ||
        (step.id === 'S23' && Boolean(answers.conflict) && answers.conflict !== 'smaller-unit') ||
        (step.id === 'S25' && Boolean(answers.reciprocal) && answers.reciprocal !== '2/1') ||
        (step.id === 'S26' && answers.contexts.includes('pages-time'));

      const msg =
        step.id === 'S26' && answers.contexts.includes('pages-time')
          ? 'Konteks waktu dan halaman tidak menunjukkan banyaknya unit pecahan. Hapus pilihan itu untuk melanjutkan.'
          : hasWrongConcept
            ? 'Pilihan konsep belum tepat. Periksa kembali makna pengukuran dan lengkapi penjelasanmu.'
            : 'Lengkapi pilihan dan refleksi pada layar ini untuk melanjutkan.';

      if (hasWrongConcept) {
        play('wrong');
        setWrongCount((c) => c + 1);
        onRecordWrong({
          step: `${step.id} · ${step.title}`,
          prompt: NARRATIONS[step.id],
          outcome: 'salah',
          feedback: msg,
          answer: {
            selected: [
              step.id === 'S22'
                ? answers.conceptMeaning
                : step.id === 'S23'
                  ? answers.conflict
                  : step.id === 'S25'
                    ? answers.reciprocal
                    : answers.contexts.join(', '),
            ].filter(Boolean),
            fields: [],
          },
        });
      } else {
        play('hint');
      }

      setStatusMessage(msg);
      setStatusSuccess(false);
      return;
    }

    if (step.id === 'S30') {
      if (!answers.completed) {
        const completedAnswers = { ...answers, completed: true };
        persistAnswers(completedAnswers);
        play('complete');
        setStatusMessage(
          'Refleksi Episode 2 selesai. Terima kasih sudah merenungkan perjalanan belajarmu!',
        );
        setStatusSuccess(true);

        const score = Math.max(80, 100 - wrongCount * 5);
        onComplete(
          score,
          `Menyelesaikan Ruang Refleksi Episode 2 (Keyakinan: ${completedAnswers.confidence}/5, Strategi: ${completedAnswers.strategy}).`,
          [
            'Refleksi makna pembagian pecahan sebagai pengukuran',
            'Menghubungkan aturan kebalikan, representasi visual, dan konteks nyata',
          ],
        );
        return;
      }
      play('click');
      onBackToMap();
      return;
    }

    play('whoosh');
    setStepIndex((prev) => prev + 1);
    setStatusMessage('');
    setStatusSuccess(false);
  };

  const goPrevious = () => {
    if (stepIndex === 0) return;
    play('click');
    setStepIndex((prev) => prev - 1);
    setStatusMessage('');
    setStatusSuccess(false);
  };

  const handleConfirmReset = () => {
    play('click');
    persistAnswers({ ...DEFAULT_ANSWERS, contexts: [] });
    setStepIndex(0);
    setConfirmReset(false);
    setWrongCount(0);
    setStatusMessage('Refleksi dimulai ulang.');
    setStatusSuccess(false);
  };

  const renderRadioList = (
    key: 'conceptMeaning' | 'conflict' | 'representation' | 'reciprocal' | 'strategy' | 'emotion',
    items: Array<[string, string]>,
  ) => (
    <div className="flex flex-col gap-2">
      {items.map(([label, value]) => {
        const active = answers[key] === value;
        return (
          <label
            key={value}
            className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-sm font-semibold transition-all ${
              active
                ? 'border-violet-400 bg-violet-500/20 text-white'
                : 'border-white/15 bg-white/10 text-violet-100 hover:bg-white/15'
            }`}
          >
            <input
              type="radio"
              name={key}
              value={value}
              checked={active}
              onChange={() => {
                play('click');
                updateField(key, value);
              }}
              className="h-4 w-4 accent-violet-400"
            />
            <span>{label}</span>
          </label>
        );
      })}
    </div>
  );

  const renderScene = () => {
    switch (step.id) {
      case 'S21':
        return (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col justify-between rounded-2xl border border-violet-300/25 bg-white/10 p-5">
              <div>
                <Sparkles className="h-8 w-8 text-amber-300" aria-hidden="true" />
                <h3 className="font-display mt-3 text-xl font-extrabold text-white">
                  Ruang Refleksi · Makna Pembagian Pecahan
                </h3>
              </div>
              <p className="mt-4 text-xs font-semibold text-violet-200">
                10 langkah singkat · Musik tenang aktif
              </p>
            </div>
            <div className="flex items-center rounded-2xl border border-white/15 bg-white/10 p-5 text-sm leading-relaxed text-violet-100">
              Mari rangkum konsep, model, strategi, dan pengalamanmu dari Misi 1 sampai Misi 4.
            </div>
          </div>
        );

      case 'S22':
        return (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="text-sm font-bold text-white">
                Apa arti 3/4 ÷ 1/4? Pilih makna yang sesuai.
              </p>
              {renderRadioList('conceptMeaning', [
                ['Berapa banyak unit 1/4 termuat dalam 3/4.', 'measurement'],
                ['Mengalikan 3/4 dengan 1/4.', 'multiply'],
                ['Membagi 3/4 menjadi empat bagian sama besar.', 'partition'],
              ])}
              <div className="mt-1 rounded-xl bg-white/95 p-3">
                <QuarterUnitSvg />
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-white/15 bg-white/10 p-4">
              <label className="text-xs font-bold text-violet-200 uppercase">
                Jelaskan arti pembagian pecahan (min. 12 huruf)
              </label>
              <textarea
                rows={4}
                maxLength={500}
                value={answers.concept}
                onChange={(e) => updateField('concept', e.target.value)}
                placeholder="Jelaskan dengan kata-katamu sendiri..."
                className="w-full rounded-xl border border-white/25 bg-slate-950/50 px-3.5 py-2.5 text-sm text-white placeholder:text-violet-300/60 focus:border-violet-300 focus:outline-none"
              />
            </div>
          </div>
        );

      case 'S23':
        return (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="text-sm font-bold text-white">
                Bandingkan 3/4 ÷ 1/4 = 3 dengan 3/4 ÷ 4 = 3/16.
              </p>
              {renderRadioList('conflict', [
                ['Unit 1/4 lebih kecil, jadi lebih banyak unit termuat dalam 3/4.', 'smaller-unit'],
                ['Pembagian selalu membuat hasil lebih kecil.', 'always-smaller'],
                ['Membagi dengan pecahan selalu membuat hasil lebih besar.', 'always-larger'],
              ])}
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="text-xs font-semibold text-violet-200">
                Pikirkan: berapa unit 1/4 yang membentuk 3/4?
              </p>
              <textarea
                rows={4}
                maxLength={500}
                value={answers.conflictReason}
                onChange={(e) => updateField('conflictReason', e.target.value)}
                placeholder="Mengapa ukuran pembagi mengubah banyaknya unit?"
                className="w-full rounded-xl border border-white/25 bg-slate-950/50 px-3.5 py-2.5 text-sm text-white placeholder:text-violet-300/60 focus:border-violet-300 focus:outline-none"
              />
            </div>
          </div>
        );

      case 'S24':
        return (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="text-sm font-bold text-white">
                Representasi mana yang paling membantumu memahami pembagian sebagai pengukuran?
              </p>
              {renderRadioList('representation', [
                ['Strip atau model area', 'area'],
                ['Garis bilangan', 'numberline'],
                ['Kelompok unit pecahan', 'groups'],
              ])}
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="text-xs font-semibold text-violet-200">
                Tunjukkan hubungan antara jumlah keseluruhan dan ukuran satu unit.
              </p>
              <textarea
                rows={4}
                maxLength={500}
                value={answers.representationReason}
                onChange={(e) => updateField('representationReason', e.target.value)}
                placeholder="Apa yang terlihat pada model pilihanmu?"
                className="w-full rounded-xl border border-white/25 bg-slate-950/50 px-3.5 py-2.5 text-sm text-white placeholder:text-violet-300/60 focus:border-violet-300 focus:outline-none"
              />
            </div>
          </div>
        );

      case 'S25':
        return (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="font-display text-base font-extrabold text-white">
                Lengkapi gagasan: 3/4 ÷ 1/2 = 3/4 × ...
              </p>
              {renderRadioList('reciprocal', [
                ['2/1', '2/1'],
                ['1/2', '1/2'],
                ['1/4', '1/4'],
              ])}
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="text-xs font-semibold text-violet-200">
                Perkalian dengan kebalikan menghasilkan 3/2; hubungkan aturan dengan ukuran unit.
              </p>
              <textarea
                rows={4}
                maxLength={500}
                value={answers.algorithmReason}
                onChange={(e) => updateField('algorithmReason', e.target.value)}
                placeholder="Mengapa 1/2 menjadi 2/1?"
                className="w-full rounded-xl border border-white/25 bg-slate-950/50 px-3.5 py-2.5 text-sm text-white placeholder:text-violet-300/60 focus:border-violet-300 focus:outline-none"
              />
            </div>
          </div>
        );

      case 'S26':
        return (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="text-sm font-bold text-white">
                Pilih konteks yang dapat dimodelkan sebagai mencari banyak unit pecahan.
              </p>
              <div className="flex flex-col gap-2">
                {[
                  ['3 1/2 kg beras dibagi ke paket 1/2 kg.', 'rice-packets'],
                  ['Mengukur banyak unit 1/4 m dalam panjang 3/4 m.', 'measure-length'],
                  ['Membaca 3 halaman selama 4 menit.', 'pages-time'],
                ].map(([label, val]) => {
                  const checked = answers.contexts.includes(val);
                  return (
                    <label
                      key={val}
                      className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-sm font-semibold transition-all ${
                        checked
                          ? val === 'pages-time'
                            ? 'border-rose-400 bg-rose-500/20 text-rose-100'
                            : 'border-violet-400 bg-violet-500/20 text-white'
                          : 'border-white/15 bg-white/10 text-violet-100 hover:bg-white/15'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleContext(val)}
                        className="h-4 w-4 accent-violet-400"
                      />
                      <span>{label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="text-xs font-semibold text-violet-200">
                Contoh dari Misi 4: 3 1/2 ÷ 1/2 = 7 paket.
              </p>
              <textarea
                rows={4}
                maxLength={500}
                value={answers.contextExample}
                onChange={(e) => updateField('contextExample', e.target.value)}
                placeholder="Apa yang dicari dan apa ukuran unitnya?"
                className="w-full rounded-xl border border-white/25 bg-slate-950/50 px-3.5 py-2.5 text-sm text-white placeholder:text-violet-300/60 focus:border-violet-300 focus:outline-none"
              />
            </div>
          </div>
        );

      case 'S27':
        return (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="text-sm font-bold text-white">
                Strategi apa yang paling membantumu memahami atau memeriksa jawaban?
              </p>
              {renderRadioList('strategy', [
                ['Menggambar model pecahan', 'model'],
                ['Menyamakan ukuran unit', 'common-unit'],
                ['Menggunakan perkalian kebalikan', 'reciprocal'],
                ['Menjelaskan dengan konteks', 'context'],
              ])}
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="text-xs font-semibold text-violet-200">
                Kamu boleh menyebutkan lebih dari satu strategi pada penjelasanmu.
              </p>
              <textarea
                rows={4}
                maxLength={500}
                value={answers.strategyExample}
                onChange={(e) => updateField('strategyExample', e.target.value)}
                placeholder="Pada misi atau soal apa strategi ini membantumu?"
                className="w-full rounded-xl border border-white/25 bg-slate-950/50 px-3.5 py-2.5 text-sm text-white placeholder:text-violet-300/60 focus:border-violet-300 focus:outline-none"
              />
            </div>
          </div>
        );

      case 'S28':
        return (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="text-sm font-bold text-white">
                Bagaimana perasaanmu ketika mempelajari pembagian pecahan?
              </p>
              {renderRadioList('emotion', [
                ['Senang', 'happy'],
                ['Penasaran', 'curious'],
                ['Biasa saja', 'neutral'],
                ['Bingung', 'confused'],
                ['Bangga', 'proud'],
              ])}
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="text-xs font-semibold text-violet-200">
                Setiap perasaan adalah bagian dari proses belajar.
              </p>
              <textarea
                rows={4}
                maxLength={500}
                value={answers.affectiveNote}
                onChange={(e) => updateField('affectiveNote', e.target.value)}
                placeholder="Apa yang membuatmu merasa demikian?"
                className="w-full rounded-xl border border-white/25 bg-slate-950/50 px-3.5 py-2.5 text-sm text-white placeholder:text-violet-300/60 focus:border-violet-300 focus:outline-none"
              />
            </div>
          </div>
        );

      case 'S29':
        return (
          <div className="flex flex-col gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 sm:p-5">
            <p className="text-sm font-bold text-white">
              Seberapa yakin kamu dapat menjelaskan makna pembagian pecahan sekarang?
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
              {[
                ['1 · Belum yakin', '1'],
                ['2 · Sedikit yakin', '2'],
                ['3 · Cukup yakin', '3'],
                ['4 · Yakin', '4'],
                ['5 · Sangat yakin', '5'],
              ].map(([label, val]) => {
                const active = answers.confidence === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      play('click');
                      updateField('confidence', val);
                    }}
                    className={`min-h-[54px] rounded-2xl border-2 px-3 py-2 text-xs font-extrabold transition-all ${
                      active
                        ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-md'
                        : 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <label className="flex flex-col gap-1.5 text-xs font-bold text-violet-200">
              <span>Catatan tentang keyakinanmu (opsional)</span>
              <textarea
                rows={2}
                maxLength={500}
                value={answers.confidenceNote}
                onChange={(e) => updateField('confidenceNote', e.target.value)}
                placeholder="Apa yang ingin kamu latih lagi?"
                className="w-full rounded-xl border border-white/25 bg-slate-950/50 px-3.5 py-2.5 text-sm text-white placeholder:text-violet-300/60 focus:border-violet-300 focus:outline-none"
              />
            </label>
          </div>
        );

      case 'S30':
        return (
          <div className="flex flex-col gap-4 rounded-2xl border border-emerald-300/30 bg-emerald-950/30 p-5 text-center sm:p-6">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg">
              <Check className="h-8 w-8" aria-hidden="true" />
            </div>
            <h3 className="font-display text-2xl font-extrabold text-white">Episode 2 Selesai!</h3>
            <p className="mx-auto max-w-lg text-sm leading-relaxed text-violet-100">
              Kamu telah merefleksikan konsep, representasi, aturan, konteks, strategi, dan pengalaman belajarmu.
            </p>
            <p className="text-xs font-semibold text-emerald-200">
              {answers.completed
                ? 'Refleksi selesai. Kamu dapat kembali ke peta Episode 2.'
                : 'Tekan tombol di bawah untuk menyelesaikan refleksi dan kembali ke peta.'}
            </p>
          </div>
        );
    }
  };

  const liveStatus =
    step.id === 'S26' && answers.contexts.includes('pages-time')
      ? 'Konteks waktu dan halaman tidak menunjukkan banyaknya unit pecahan. Hapus pilihan itu untuk melanjutkan.'
      : statusMessage;

  const liveSuccess = step.id === 'S26' && answers.contexts.includes('pages-time') ? false : statusSuccess;

  const nextLabel =
    stepIndex === 0
      ? 'Mulai refleksi'
      : step.id === 'S30'
        ? answers.completed
          ? 'Kembali ke peta'
          : 'Selesaikan refleksi'
        : 'Lanjut';

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 safe-px py-4 sm:px-6 sm:py-6">
      <div className="rounded-3xl border border-violet-300/30 bg-gradient-to-br from-[#251149] via-[#2e1559] to-[#1e1240] p-4 text-white shadow-xl sm:p-7">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
          <div>
            <p className="text-xs font-extrabold tracking-wider text-violet-300 uppercase">
              EPISODE 2 • RUANG REFLEKSI
            </p>
            <h2 className="font-display mt-0.5 text-xl font-extrabold sm:text-2xl">
              The Chamber of Measured Wisdom
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              play('click');
              setConfirmReset((prev) => !prev);
            }}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 text-xs font-bold text-white transition-colors hover:bg-white/20"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ulangi refleksi</span>
          </button>
        </div>

        {confirmReset && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-300/40 bg-rose-950/60 p-3 text-xs">
            <span>Hapus semua jawaban refleksi dan mulai dari awal?</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[36px] rounded-xl bg-white/15 px-3 font-bold text-white"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-[36px] rounded-xl bg-rose-500 px-3 font-bold text-white"
              >
                Ya, hapus
              </button>
            </div>
          </div>
        )}

        {/* Narration */}
        <div
          aria-live="polite"
          className="mt-4 rounded-2xl border border-violet-300/20 bg-white/10 px-4 py-3 text-sm font-semibold text-violet-100"
        >
          {NARRATIONS[step.id]}
        </div>

        {/* Scene body */}
        <div className="mt-4">{renderScene()}</div>

        {/* Live Status */}
        {liveStatus && (
          <p
            role="status"
            className={`mt-4 rounded-2xl border px-4 py-3 text-xs font-bold sm:text-sm ${
              liveSuccess
                ? 'border-emerald-300/40 bg-emerald-500/20 text-emerald-100'
                : 'border-amber-300/40 bg-amber-500/20 text-amber-100'
            }`}
          >
            {liveStatus}
          </p>
        )}

        {/* Controls */}
        <div className="mt-5 flex flex-col gap-3 border-t border-white/15 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            disabled={stepIndex === 0}
            onClick={goPrevious}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 text-sm font-bold text-white transition-all hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Sebelumnya</span>
          </button>

          <div className="flex flex-1 flex-col items-center gap-1.5 px-2">
            <span className="tabular-nums text-xs font-bold text-violet-200">
              {step.id} · {stepIndex + 1} dari {STEPS.length}
            </span>
            <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-400 to-amber-300 transition-all duration-300"
                style={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={goNext}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 text-sm font-extrabold text-slate-950 shadow-lg transition-all hover:bg-amber-300 active:scale-[0.98]"
          >
            <span>{nextLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
