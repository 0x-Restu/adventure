import { useState } from 'react';
import { Plus, RotateCcw } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';

interface E02M04MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
  onGoToReflection?: () => void;
}

const STEPS = [
  {
    id: 'S16',
    label: 'EXPLORING THE EXPEDITION PROBLEM',
    kicker: 'MISI 4 · EXPLORING THE EXPEDITION PROBLEM',
    icon: '🔎',
    title: 'Menjelajahi masalah ekspedisi',
    description:
      'Baca masalah persediaan beras. Tandai jumlah beras, ukuran satu paket, dan hal yang ditanyakan.',
    action: 'Periksa informasi',
    total: 3,
  },
  {
    id: 'S17',
    label: 'IDENTIFYING THE MEASUREMENT STRUCTURE',
    kicker: 'MISI 4 · IDENTIFYING THE MEASUREMENT STRUCTURE',
    icon: '⚖️',
    title: 'Mengenali struktur pengukuran',
    description: 'Pisahkan kuantitas total, ukuran setiap paket, dan banyak paket yang dicari.',
    action: 'Periksa struktur',
    total: 3,
  },
  {
    id: 'S18',
    label: 'BUILDING THE MODEL',
    kicker: 'MISI 4 · BUILDING THE MODEL',
    icon: '📐',
    title: 'Membangun model',
    description:
      'Pilih representasi yang dapat menunjukkan banyak unit 1/2 kg di dalam 3 1/2 kg, lalu tempatkan unitnya.',
    action: 'Periksa model',
    total: 2,
  },
  {
    id: 'S19',
    label: 'SOLVING AND ALLOCATING',
    kicker: 'MISI 4 · SOLVING AND ALLOCATING',
    icon: '🧮',
    title: 'Menyelesaikan dan mengalokasikan',
    description:
      'Hitung jumlah paket dan hubungkan hasil perhitungan dengan paket bantuan yang dapat dibuat.',
    action: 'Periksa perhitungan',
    total: 3,
  },
  {
    id: 'S20',
    label: 'EXPLAINING THE EXPEDITION DECISION',
    kicker: 'MISI 4 · EXPLAINING THE EXPEDITION DECISION',
    icon: '💬',
    title: 'Menjelaskan keputusan',
    description:
      'Jelaskan mengapa masalah ini merupakan pembagian pecahan dan apa arti hasilnya dalam konteks ekspedisi.',
    action: 'Selesaikan misi',
    total: 2,
  },
] as const;

export function E02M04Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
  onGoToReflection,
}: E02M04MissionProps) {
  const { play } = useGameAudio();

  const [stepIndex, setStepIndex] = useState(0);
  const [locked, setLocked] = useState(false);
  const [finished, setFinished] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // S16
  const [totalAmount, setTotalAmount] = useState('');
  const [unitSize, setUnitSize] = useState('');
  const [unknownValue, setUnknownValue] = useState('');

  // S17
  const [structureTotal, setStructureTotal] = useState('');
  const [structureUnit, setStructureUnit] = useState('');
  const [structureAsked, setStructureAsked] = useState('');

  // S18
  const [selectedModel, setSelectedModel] = useState<'area' | 'numberline' | 'groups' | ''>('');
  const [unitCount, setUnitCount] = useState(0);
  const [modelLocked, setModelLocked] = useState(false);

  // S19
  const [convertMixed, setConvertMixed] = useState('');
  const [divideFractions, setDivideFractions] = useState('');
  const [packageAnswer, setPackageAnswer] = useState('');
  const [calcHint, setCalcHint] = useState(false);

  // S20
  const [explainDivision, setExplainDivision] = useState('');
  const [explainResult, setExplainResult] = useState('');
  const [explainHint, setExplainHint] = useState(false);

  const step = STEPS[stepIndex];

  const completeStep = (message: string) => {
    setLocked(true);
    if (step.id === 'S18') setModelLocked(true);
    play(stepIndex === STEPS.length - 1 ? 'complete' : 'correct');
    setFeedback({ message, isSuccess: true });

    if (stepIndex === STEPS.length - 1) {
      setFinished(true);
      const score = Math.max(70, 100 - wrongCount * 5);
      onComplete(
        score,
        `Menyelesaikan ekspedisi bantuan 3 1/2 kg ÷ 1/2 kg = 7 paket melalui model pengukuran, perhitungan pecahan campuran, dan penjelasan kontekstual.`,
        [
          'Mengidentifikasi struktur pengukuran dalam soal cerita pecahan',
          'Menyelesaikan pembagian bilangan campuran dengan pecahan satuan dan menafsirkan hasilnya',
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
    if (finished || (locked && stepIndex === STEPS.length - 1)) {
      if (onGoToReflection) onGoToReflection();
      else onBackToMap();
      return;
    }

    if (locked) {
      play('whoosh');
      setStepIndex((prev) => prev + 1);
      setLocked(false);
      setFeedback(null);
      return;
    }

    if (stepIndex === 0) {
      const ok = totalAmount === 'total' && unitSize === 'unit' && unknownValue === 'unknown';
      if (ok) {
        completeStep(
          'Tepat! Kamu menemukan jumlah total, ukuran unit tiap paket, dan banyak paket yang dicari.',
        );
      } else {
        recordWrong(
          'Baca kembali cerita: 3 1/2 kg adalah jumlah total, 1/2 kg isi setiap paket, dan banyak paket belum diketahui.',
          [],
          [
            { label: 'Kuantitas total', value: totalAmount || '-' },
            { label: 'Ukuran satu paket', value: unitSize || '-' },
            { label: 'Yang ditanyakan', value: unknownValue || '-' },
          ],
        );
      }
      return;
    }

    if (stepIndex === 1) {
      const ok = structureTotal === '3.5' && structureUnit === '0.5' && structureAsked === '7';
      if (ok) {
        completeStep(
          'Struktur masalah tepat: total 3 1/2 kg dibagi unit 1/2 kg, untuk mencari banyak paket.',
        );
      } else {
        recordWrong(
          'Petunjuk: yang diketahui sebagai total adalah 3 1/2 kg. Satu paket memakai 1/2 kg, dan pertanyaannya meminta jumlah paket.',
          [],
          [
            { label: 'Total beras', value: structureTotal || '-' },
            { label: 'Isi tiap paket', value: structureUnit || '-' },
            { label: 'Yang dicari', value: structureAsked || '-' },
          ],
        );
      }
      return;
    }

    if (stepIndex === 2) {
      if (selectedModel && unitCount === 7) {
        const modelName =
          selectedModel === 'area'
            ? 'area'
            : selectedModel === 'numberline'
              ? 'garis bilangan'
              : 'kelompok';
        completeStep(
          `Model ${modelName} menunjukkan tujuh unit 1/2 kg di dalam 3 1/2 kg.`,
        );
      } else {
        recordWrong(
          'Model harus menunjukkan berapa banyak unit 1/2 kg yang termuat. Pilih representasi, lalu hitung tujuh unit satu per satu.',
          [selectedModel || 'Belum pilih model', `${unitCount} dari 7 unit`],
        );
      }
      return;
    }

    if (stepIndex === 3) {
      const ok =
        convertMixed === '7/2' && divideFractions === '7' && packageAnswer === '7';
      if (ok) {
        completeStep('Benar! 3 1/2 = 7/2 dan 7/2 ÷ 1/2 = 7, jadi dapat dibuat tujuh paket.');
      } else {
        setCalcHint(true);
        recordWrong(
          'Periksa konversi pecahan campuran, lalu hitung berapa unit 1/2 yang termuat. Petunjuk langkah hitung ditampilkan.',
          [],
          [
            { label: 'Ubah 3 1/2', value: convertMixed || '-' },
            { label: 'Hitung 7/2 ÷ 1/2', value: divideFractions || '-' },
            { label: 'Banyak paket', value: packageAnswer || '-' },
          ],
        );
      }
      return;
    }

    const divisionReason = explainDivision.trim();
    const resultMeaning = explainResult.trim();
    const explainsMeasurement =
      divisionReason.length >= 20 &&
      /bagi|pembagi|banyak|berapa|unit|ukuran|setengah|paket/i.test(divisionReason) &&
      /3\s*1\/2|3½|3,5|3.5|tiga setengah/i.test(divisionReason) &&
      /1\/2|½|0,5|0.5/i.test(divisionReason);
    const explainsContext =
      resultMeaning.length >= 15 &&
      /7|tujuh/i.test(resultMeaning) &&
      /paket/i.test(resultMeaning) &&
      /1\/2|½|setengah/i.test(resultMeaning);

    if (explainsMeasurement && explainsContext) {
      completeStep(
        'Penjelasanmu menghubungkan struktur pembagian dan arti 7 paket dalam konteks ekspedisi. Misi selesai!',
      );
    } else {
      setExplainHint(true);
      recordWrong(
        'Tambahkan alasan bahwa kamu mencari banyak unit 1/2 kg dalam 3 1/2 kg, lalu jelaskan bahwa hasil 7 berarti tujuh paket. Kamu boleh merevisi tanpa penalti.',
        [],
        [
          { label: 'Mengapa pembagian pecahan', value: divisionReason || '-' },
          { label: 'Arti hasil 7', value: resultMeaning || '-' },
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
    setTotalAmount('');
    setUnitSize('');
    setUnknownValue('');
    setStructureTotal('');
    setStructureUnit('');
    setStructureAsked('');
    setSelectedModel('');
    setUnitCount(0);
    setModelLocked(false);
    setConvertMixed('');
    setDivideFractions('');
    setPackageAnswer('');
    setCalcHint(false);
    setExplainDivision('');
    setExplainResult('');
    setExplainHint(false);
  };

  const progressCount = (() => {
    if (stepIndex === 0) {
      return [totalAmount, unitSize, unknownValue].filter(Boolean).length;
    }
    if (stepIndex === 1) {
      return [structureTotal, structureUnit, structureAsked].filter(Boolean).length;
    }
    if (stepIndex === 2) {
      return Number(Boolean(selectedModel)) + Number(unitCount === 7);
    }
    if (stepIndex === 3) {
      return [convertMixed, divideFractions, packageAnswer].filter(Boolean).length;
    }
    return [explainDivision, explainResult].filter((v) => v.trim().length >= 5).length;
  })();

  const renderStage = () => {
    if (stepIndex === 0 || stepIndex === 1) {
      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-gradient-to-b from-amber-50/80 to-orange-50/50 p-4 sm:p-6">
          <div className="rounded-2xl border border-amber-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-extrabold tracking-wider text-amber-800 uppercase">
              Misi Persediaan Ekspedisi Kerajaan
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
              Kerajaan menyiapkan ekspedisi bantuan pangan dengan total{' '}
              <strong className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-950">
                3 1/2 kg beras
              </strong>
              . Setiap paket bantuan harus berisi tepat{' '}
              <strong className="rounded bg-sky-100 px-1.5 py-0.5 text-sky-950">
                1/2 kg beras
              </strong>
              . Berapa banyak paket bantuan yang dapat dibuat?
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-2 rounded-2xl border border-amber-200 bg-white p-4">
              <span className="text-xs font-bold text-slate-500 uppercase">Persediaan Total</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3].map((kg) => (
                  <div
                    key={kg}
                    className="flex h-12 flex-1 items-center justify-center rounded-xl border-2 border-amber-400 bg-amber-100 font-display text-sm font-extrabold text-amber-950"
                  >
                    1 kg
                  </div>
                ))}
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-amber-400 bg-amber-50 font-display text-xs font-extrabold text-amber-950">
                  1/2
                </div>
              </div>
              <span className="text-xs font-bold text-amber-800">3 1/2 kg beras</span>
            </div>

            <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-sky-200 bg-white p-4 text-center">
              <span className="text-xs font-bold text-slate-500 uppercase">Ukuran 1 Paket</span>
              <div className="flex h-12 w-24 items-center justify-center rounded-xl border-2 border-sky-500 bg-sky-100 font-display text-base font-extrabold text-sky-950">
                1/2 kg
              </div>
              <span className="text-xs font-bold text-sky-800">Unit pengukuran</span>
            </div>
          </div>

          {stepIndex === 1 && (
            <div className="rounded-2xl border border-amber-200 bg-white px-4 py-3 text-center font-display text-base font-extrabold text-slate-900 shadow-xs sm:text-lg">
              3 1/2 kg ÷ 1/2 kg per paket = ? paket
            </div>
          )}
        </div>
      );
    }

    if (stepIndex === 2) {
      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 sm:p-6">
          <div className="rounded-2xl border border-amber-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-extrabold tracking-wider text-amber-800 uppercase">
              {selectedModel === 'numberline'
                ? 'Garis Bilangan (0 sampai 3 1/2 kg)'
                : selectedModel === 'groups'
                  ? 'Model Kelompok Paket 1/2 kg'
                  : 'Model Area Strip 3 1/2 kg'}
            </p>

            {selectedModel === 'numberline' ? (
              <svg viewBox="0 0 320 82" className="mt-3 h-20 w-full" aria-hidden="true">
                <line x1="16" y1="54" x2="304" y2="54" stroke="#64748b" strokeWidth="2.5" />
                {[0, 1, 2, 3, 4, 5, 6, 7].map((tick) => {
                  const x = 16 + tick * 40;
                  const label =
                    tick % 2 === 0 ? String(tick / 2) : tick === 1 ? '1/2' : `${Math.floor(tick / 2)} 1/2`;
                  return (
                    <g key={tick}>
                      <line x1={x} y1="48" x2={x} y2="60" stroke="#334155" strokeWidth="2" />
                      <text
                        x={x}
                        y="74"
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill="#0f172a"
                      >
                        {label}
                      </text>
                    </g>
                  );
                })}
                {Array.from({ length: unitCount }, (_, hop) => {
                  const x1 = 16 + hop * 40;
                  const x2 = x1 + 40;
                  const mid = (x1 + x2) / 2;
                  return (
                    <path
                      key={hop}
                      d={`M ${x1} 50 Q ${mid} 20 ${x2} 50`}
                      fill="none"
                      stroke="#059669"
                      strokeWidth="2.5"
                    />
                  );
                })}
              </svg>
            ) : selectedModel === 'groups' ? (
              <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7">
                {Array.from({ length: 7 }, (_, idx) => {
                  const active = idx < unitCount;
                  return (
                    <div
                      key={idx}
                      className={`flex min-h-[68px] flex-col items-center justify-center rounded-xl border-2 p-2 transition-all ${
                        active
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                          : 'border-dashed border-slate-300 bg-slate-50 text-slate-400'
                      }`}
                    >
                      <span className="text-lg" aria-hidden="true">
                        {active ? '🛍️' : '▫️'}
                      </span>
                      <span className="font-display text-xs font-extrabold">1/2 kg</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-4 gap-1.5 sm:grid-cols-7">
                {Array.from({ length: 7 }, (_, idx) => {
                  const active = idx < unitCount;
                  return (
                    <div
                      key={idx}
                      className={`flex h-14 flex-col items-center justify-center rounded-xl border-2 font-display text-xs font-extrabold transition-all ${
                        active
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : 'border-amber-200 bg-amber-50 text-amber-800'
                      }`}
                    >
                      <span>1/2</span>
                      <span className="text-[10px] opacity-85">#{idx + 1}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {modelLocked && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-sm font-bold text-emerald-900">
              Model menunjukkan 7 paket bantuan.
            </div>
          )}
        </div>
      );
    }

    if (stepIndex === 3) {
      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 sm:p-6">
          <div className="rounded-2xl border border-amber-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-extrabold tracking-wider text-amber-800 uppercase">
              Alur Perhitungan Ekspedisi
            </p>
            <div className="mt-3 flex flex-col gap-2 font-display text-base font-extrabold text-slate-900 sm:text-lg">
              <div className="rounded-xl bg-slate-50 px-3.5 py-2">
                1. 3 1/2 = {convertMixed || '?'}
              </div>
              <div className="rounded-xl bg-slate-50 px-3.5 py-2">
                2. 7/2 ÷ 1/2 = {divideFractions || '?'}
              </div>
              <div className="rounded-xl bg-emerald-50 px-3.5 py-2 text-emerald-900">
                3. Total alokasi = {packageAnswer ? `${packageAnswer} paket` : '? paket'}
              </div>
            </div>
          </div>

          {calcHint && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
              <p className="font-extrabold">Petunjuk langkah hitung</p>
              <ol className="mt-1.5 list-decimal space-y-1 pl-4">
                <li>Ubah pecahan campuran: 3 1/2 = 7/2.</li>
                <li>Membagi dengan 1/2 sama dengan mengalikan dengan 2/1.</li>
                <li>7/2 × 2/1 = 7 paket.</li>
              </ol>
            </div>
          )}

          {modelLocked && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-900">
              🛍️ 7 paket bantuan, masing-masing berisi 1/2 kg beras.
            </div>
          )}
        </div>
      );
    }

    // S20 stage visual
    return (
      <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 sm:p-6">
        <div className="rounded-2xl border border-amber-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-extrabold tracking-wider text-amber-800 uppercase">
            Ringkasan Keputusan Ekspedisi
          </p>
          <p className="mt-1.5 font-display text-lg font-extrabold text-slate-900">
            3 1/2 kg ÷ 1/2 kg = 7 paket bantuan
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Pastikan penjelasanmu mengaitkan total beras, ukuran tiap paket, operasi pembagian, dan arti hasil 7 paket.
          </p>
        </div>

        {explainHint && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
            <p className="font-extrabold">Awal kalimat untuk membantumu</p>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4">
              <li>
                “Ini pembagian karena saya mencari berapa banyak unit … kg yang termuat dalam … kg.”
              </li>
              <li>“Hasil 7 berarti ada … paket, masing-masing berisi … kg.”</li>
            </ol>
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
            Pilih informasi pada soal yang menjadi bagian dari masalah pengukuran.
          </p>

          <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
            <span>Kuantitas total yang dibagi</span>
            <select
              disabled={locked}
              value={totalAmount}
              onChange={(e) => {
                play('click');
                setTotalAmount(e.target.value);
                setFeedback(null);
              }}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="">Pilih informasi…</option>
              <option value="total">3 1/2 kg beras</option>
              <option value="unit">1/2 kg beras</option>
              <option value="unknown">Banyak paket</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
            <span>Ukuran satu paket (unit pengukuran)</span>
            <select
              disabled={locked}
              value={unitSize}
              onChange={(e) => {
                play('click');
                setUnitSize(e.target.value);
                setFeedback(null);
              }}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="">Pilih informasi…</option>
              <option value="total">3 1/2 kg beras</option>
              <option value="unit">1/2 kg beras</option>
              <option value="unknown">Banyak paket</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
            <span>Yang ditanyakan</span>
            <select
              disabled={locked}
              value={unknownValue}
              onChange={(e) => {
                play('click');
                setUnknownValue(e.target.value);
                setFeedback(null);
              }}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="">Pilih informasi…</option>
              <option value="total">Jumlah seluruh beras</option>
              <option value="unit">Isi setiap paket</option>
              <option value="unknown">Banyak paket yang dapat dibuat</option>
            </select>
          </label>
        </div>
      );
    }

    if (stepIndex === 1) {
      return (
        <div className="flex flex-col gap-3">
          <p className="text-xs font-semibold text-slate-600">
            Lengkapi tiga bagian struktur masalah dengan informasi yang tepat.
          </p>

          <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
            <span>Total beras (kuantitas yang dibagi)</span>
            <select
              disabled={locked}
              value={structureTotal}
              onChange={(e) => {
                play('click');
                setStructureTotal(e.target.value);
                setFeedback(null);
              }}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="">Pilih…</option>
              <option value="3.5">3 1/2 kg</option>
              <option value="0.5">1/2 kg</option>
              <option value="7">7 paket</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
            <span>Isi tiap paket (unit pengukuran)</span>
            <select
              disabled={locked}
              value={structureUnit}
              onChange={(e) => {
                play('click');
                setStructureUnit(e.target.value);
                setFeedback(null);
              }}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="">Pilih…</option>
              <option value="3.5">3 1/2 kg</option>
              <option value="0.5">1/2 kg</option>
              <option value="7">7 paket</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
            <span>Yang dicari (banyak unit)</span>
            <select
              disabled={locked}
              value={structureAsked}
              onChange={(e) => {
                play('click');
                setStructureAsked(e.target.value);
                setFeedback(null);
              }}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="">Pilih…</option>
              <option value="3.5">3 1/2 kg</option>
              <option value="0.5">1/2 kg</option>
              <option value="7">Banyak paket</option>
            </select>
          </label>
        </div>
      );
    }

    if (stepIndex === 2) {
      return (
        <div className="flex flex-col gap-3">
          <p className="text-xs font-semibold text-slate-600">
            Ketiga jenis model dapat menunjukkan kuantitas yang sama. Pilih satu, lalu hitung setiap unit 1/2 kg.
          </p>

          <div className="flex flex-col gap-2">
            {[
              {
                value: 'area' as const,
                label: 'Model area: bagi strip 3 1/2 kg menjadi bagian-bagian 1/2 kg.',
              },
              {
                value: 'numberline' as const,
                label: 'Garis bilangan: hitung lompatan 1/2 kg sampai 3 1/2 kg.',
              },
              {
                value: 'groups' as const,
                label: 'Model kelompok: hitung kelompok berisi 1/2 kg.',
              },
            ].map((choice) => (
              <label
                key={choice.value}
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-xs font-semibold transition-colors ${
                  selectedModel === choice.value
                    ? 'border-sky-500 bg-sky-50 text-sky-950'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="modelType"
                  value={choice.value}
                  disabled={modelLocked}
                  checked={selectedModel === choice.value}
                  onChange={() => {
                    play('click');
                    setSelectedModel(choice.value);
                    setFeedback(null);
                  }}
                  className="mt-0.5 h-4 w-4 accent-sky-600"
                />
                <span>{choice.label}</span>
              </label>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!selectedModel || unitCount >= 7 || modelLocked}
              onClick={() => {
                play('snap');
                setUnitCount((prev) => Math.min(7, prev + 1));
                setFeedback(null);
              }}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-3 text-xs font-bold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Tambahkan 1 unit</span>
            </button>

            <button
              type="button"
              disabled={unitCount === 0 || modelLocked}
              onClick={() => {
                play('click');
                setUnitCount(0);
                setFeedback(null);
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Ulangi hitungan</span>
            </button>
          </div>

          <p className="tabular-nums text-xs font-bold text-slate-600">
            {unitCount} dari 7 unit 1/2 kg
          </p>
        </div>
      );
    }

    if (stepIndex === 3) {
      return (
        <div className="flex flex-col gap-3">
          <p className="text-xs font-semibold text-slate-600">
            Pilih hasil setiap langkah. Hubungkan perhitungan dengan tujuh paket berisi 1/2 kg.
          </p>

          <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
            <span>1 · Ubah 3 1/2 menjadi pecahan biasa</span>
            <select
              disabled={locked}
              value={convertMixed}
              onChange={(e) => {
                play('click');
                setConvertMixed(e.target.value);
                setFeedback(null);
              }}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="">Pilih…</option>
              <option value="5/2">5/2</option>
              <option value="7/2">7/2</option>
              <option value="7/3">7/3</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
            <span>2 · Hitung 7/2 ÷ 1/2</span>
            <select
              disabled={locked}
              value={divideFractions}
              onChange={(e) => {
                play('click');
                setDivideFractions(e.target.value);
                setFeedback(null);
              }}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="">Pilih…</option>
              <option value="7/4">7/4</option>
              <option value="7">7</option>
              <option value="14">14</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
            <span>3 · Banyak paket bantuan</span>
            <select
              disabled={locked}
              value={packageAnswer}
              onChange={(e) => {
                play('click');
                setPackageAnswer(e.target.value);
                setFeedback(null);
              }}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="">Pilih…</option>
              <option value="3">3 paket</option>
              <option value="7">7 paket</option>
              <option value="14">14 paket</option>
            </select>
          </label>
        </div>
      );
    }

    // S20
    return (
      <div className="flex flex-col gap-3">
        <p className="text-xs font-semibold text-slate-600">
          Tuliskan alasanmu dengan runtut. Jelaskan hubungan cerita, operasi, dan makna jawaban.
        </p>

        <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
          <span>Mengapa masalah ini merupakan pembagian pecahan?</span>
          <textarea
            rows={3}
            maxLength={500}
            disabled={locked}
            value={explainDivision}
            onChange={(e) => {
              setExplainDivision(e.target.value);
              setFeedback(null);
            }}
            placeholder="Apa yang dibagi? Seberapa besar tiap paket? Apa yang dicari?"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
          <span>Apa arti hasil 7 dalam konteks masalah?</span>
          <textarea
            rows={3}
            maxLength={500}
            disabled={locked}
            value={explainResult}
            onChange={(e) => {
              setExplainResult(e.target.value);
              setFeedback(null);
            }}
            placeholder="Jelaskan arti 7 paket dan isi tiap paket."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
          />
        </label>
      </div>
    );
  };

  const actionLabel =
    finished || (locked && stepIndex === STEPS.length - 1)
      ? onGoToReflection
        ? 'Lanjut ke refleksi Episode 2'
        : 'Kembali ke peta misi'
      : locked
        ? 'Lanjutkan misi'
        : step.action;

  return (
    <MissionShell
      missionBadge="EPISODE 2 • MISI 4"
      missionTitle="The Kingdom Supply Expedition"
      missionSubtitle="Gunakan pembagian sebagai pengukuran untuk menyiapkan paket bantuan kerajaan."
      stageLabel="THE KINGDOM SUPPLY EXPEDITION"
      stageTip={locked ? 'Tahap selesai' : step.description}
      stageFooter="⚖️ Ketahui jumlah keseluruhan, ukuran setiap unit, dan banyak unit yang termuat."
      sceneLabel={`${step.id} · ${step.label}`}
      progressLabel={`${stepIndex + 1} dari ${STEPS.length}`}
      progressPercent={((stepIndex + 1) / STEPS.length) * 100}
      sceneIcon={step.icon}
      kicker={step.kicker}
      title={step.title}
      description={step.description}
      feedback={feedback}
      actionLabel={actionLabel}
      onAction={handleAction}
      onRestart={handleRestart}
      onBackToMap={onBackToMap}
      showBackToMapButton={finished || (locked && stepIndex === STEPS.length - 1)}
      tinyNote={
        locked
          ? 'Tahap ini selesai. Kamu dapat melanjutkan atau mengunjungi tahap sebelumnya.'
          : 'Kamu bisa mengubah pilihan sebelum memeriksa jawaban.'
      }
      stageContent={renderStage()}
      panelExtras={
        <div className="flex flex-col gap-3">
          {renderPanelExtras()}
          {stepIndex < 4 && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-3.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Informasi ditandai</span>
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
                {stepIndex === 2
                  ? 'Pilih model dan hitung semua unit berukuran 1/2 kg.'
                  : `Lengkapi ${step.total} informasi sebelum melanjutkan.`}
              </p>
            </div>
          )}
        </div>
      }
    />
  );
}
