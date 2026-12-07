import { useState } from 'react';
import { Check } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from './MissionShell';

interface E01M04MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
}

const GRID_CORRECT = [0, 1, 2, 5, 6, 7];

const SCENES = [
  {
    id: 'S17',
    variant: 'A',
    label: 'RELASI BAGIAN',
    title: 'Apa urutan dalam cerita?',
    description:
      'Warga memiliki 120 kg beras. Mula-mula digunakan 3/5 dari seluruh beras, lalu 2/3 dari bagian pertama itu untuk membuat kue.',
    prompt: 'Amati hubungan seluruh beras, bagian pertama, dan bagian kedua.',
    type: 'observe' as const,
    action: 'Bandingkan dua hubungan',
  },
  {
    id: 'S17',
    variant: 'B',
    label: 'PILIH HUBUNGAN BAGIANNYA',
    title: 'Pilih hubungan yang sesuai cerita',
    description:
      'Apakah 2/3 bagian kedua diambil dari hasil tahap pertama, atau kedua pecahan dihitung terpisah dari seluruh beras?',
    prompt: 'Pilih model hubungan pada gambar.',
    type: 'choice' as const,
    choices: [
      { label: 'A. Bagian dari bagian: 2/3 dari hasil 3/5', value: 'part-of-part' },
      { label: 'B. Dua bagian terpisah dari keseluruhan', value: 'separate-parts' },
    ],
    correct: 'part-of-part',
    action: 'Periksa hubungan',
    success: 'Benar. Bagian kedua, 2/3, diambil dari bagian pertama 3/5.',
  },
  {
    id: 'S18',
    variant: 'A',
    label: 'BANGUN MODEL MATEMATIKA',
    title: 'Tandai petak irisan',
    description:
      'Pada model 5 × 3, tandai 6 petak irisan yang mewakili 3/5 dari kolom dan 2/3 dari baris. Hasilnya 6/15 atau 2/5 dari seluruh beras.',
    prompt: 'Pilih enam petak irisan pada kisi.',
    type: 'grid' as const,
    action: 'Periksa model',
    success: 'Tepat! Enam dari 15 petak adalah 2/5 dari seluruh model.',
  },
  {
    id: 'S18',
    variant: 'B',
    label: 'BANDINGKAN MODEL',
    title: 'Hubungkan dua tahap pewarnaan',
    description:
      'Model pertama menandai 3 dari 5 kolom. Model kedua membagi hasil itu menjadi 3 baris dan memilih 2 baris. Irisannya 6 dari 15 petak.',
    prompt: 'Amati dua tahap pewarnaan dan hasil irisannya.',
    type: 'observe' as const,
    action: 'Hitung jumlah beras',
  },
  {
    id: 'S19',
    variant: 'A',
    label: 'HITUNG DAN AMBIL KEPUTUSAN',
    title: 'Berapa kilogram beras untuk kue?',
    description:
      'Hitung 3/5 dari 120 kg, lalu ambil 2/3 dari hasil tahap pertama. Pilih jumlah beras yang tepat.',
    prompt: 'Pilih hasil perhitungan pada panel kanan.',
    type: 'choice' as const,
    choices: [
      { label: 'A. Buat 48 kg kue', value: '48-kg' },
      { label: 'B. Buat 72 kg kue', value: '72-kg' },
      { label: 'C. Buat 20 kg kue', value: '20-kg' },
    ],
    correct: '48-kg',
    action: 'Periksa perhitungan',
    success: 'Benar. 3/5 dari 120 kg adalah 72 kg, lalu 2/3 dari 72 kg adalah 48 kg.',
  },
  {
    id: 'S19',
    variant: 'B',
    label: 'PILIH KEPUTUSAN',
    title: 'Tentukan persediaan untuk kue',
    description:
      'Gunakan hasil 2/3 dari 3/5 × 120 kg untuk memilih jumlah beras yang akan digunakan.',
    prompt: 'Pilih satu keputusan pada gambar.',
    type: 'choice' as const,
    choices: [
      { label: 'A. 48 kg kue', value: '48-kg' },
      { label: 'B. 72 kg kue', value: '72-kg' },
      { label: 'C. 20 kg kue', value: '20-kg' },
    ],
    correct: '48-kg',
    action: 'Periksa keputusan',
    success: 'Keputusan tepat. Persediaan yang digunakan untuk kue adalah 48 kg beras.',
  },
  {
    id: 'S20',
    variant: 'A',
    label: 'JELASKAN KEPUTUSANMU',
    title: 'Mengapa dibutuhkan 48 kg?',
    description:
      'Jelaskan hubungan 3/5 dan 2/3 serta tunjukkan langkah yang menghasilkan 48 kg beras.',
    prompt: 'Tuliskan alasan dan langkah perhitunganmu.',
    type: 'text' as const,
    fieldKey: 'decisionReason',
    fieldLabel: 'Jelaskan alasan dan langkah perhitungan untuk mendapatkan 48 kg beras',
    action: 'Simpan penjelasan',
    success: 'Penjelasan tersimpan. Akhiri misi dengan refleksi strategi.',
  },
  {
    id: 'S20',
    variant: 'B',
    label: 'CERITAKAN STRATEGIMU',
    title: 'Lengkapi refleksi strategi',
    description:
      'Jelaskan hubungan bagian dari bagian dengan perhitunganmu. Checklist bantuan bersifat opsional.',
    prompt: 'Tuliskan refleksi singkat dan pilih bantuan jika berguna.',
    type: 'reflection' as const,
    fieldKey: 'strategyReflection',
    fieldLabel:
      'Tuliskan refleksi strategi tentang hubungan bagian, langkah hitung, dan makna 48 kg',
    supports: ['Hubungan bagian', 'Langkah hitung', 'Makna 48 kg'],
    action: 'Selesaikan misi',
    final: true,
    success: 'Jawaban tersimpan. Kamu berhasil menyelesaikan Misi 4!',
  },
] as const;

export function E01M04Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
}: E01M04MissionProps) {
  const { play } = useGameAudio();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState('');
  const [selectedCells, setSelectedCells] = useState<Set<number>>(() => new Set());
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [supportsChecked, setSupportsChecked] = useState<Record<number, boolean>>({});
  const [locked, setLocked] = useState(false);
  const [finished, setFinished] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  const scene = SCENES[sceneIndex];

  const requiredAnswerProvided = (): boolean => {
    if (scene.type === 'choice') return Boolean(selectedChoice);
    if (scene.type === 'grid') return selectedCells.size === GRID_CORRECT.length;
    if (scene.type === 'text' || scene.type === 'reflection') {
      return (answers[scene.fieldKey] || '').trim().length >= 5;
    }
    return true;
  };

  const toggleGridCell = (index: number) => {
    if (locked) return;
    const next = new Set(selectedCells);
    if (next.has(index)) {
      next.delete(index);
      play('click');
    } else if (next.size < GRID_CORRECT.length) {
      next.add(index);
      play('snap');
    } else {
      play('hint');
    }
    setSelectedCells(next);
    setFeedback(null);
  };

  const advance = () => {
    if (sceneIndex === SCENES.length - 1) {
      setFinished(true);
      play('complete');
      const score = Math.max(70, 100 - wrongCount * 5);
      onComplete(
        score,
        `Memecahkan masalah panen desa: 2/3 dari 3/5 × 120 kg = 2/5 × 120 kg = 48 kg beras. Strategi: "${(answers.strategyReflection || '').trim()}"`,
        [
          'Memodelkan bagian dari bagian (2/3 × 3/5 = 2/5)',
          'Menghitung persediaan kue 48 kg dari 120 kg beras',
        ],
      );
    } else {
      play('whoosh');
      setSceneIndex((prev) => prev + 1);
    }
    setSelectedChoice('');
    setSelectedCells(new Set());
    setLocked(false);
    setFeedback(null);
  };

  const handleAction = () => {
    if (finished) {
      onBackToMap();
      return;
    }
    if (locked || scene.type === 'observe') {
      advance();
      return;
    }
    if (!requiredAnswerProvided()) return;

    if (scene.type === 'choice' && selectedChoice !== scene.correct) {
      const msg =
        'Belum tepat. Perhatikan apakah bagian kedua diambil dari seluruh beras atau dari bagian pertama.';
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

    if (scene.type === 'grid') {
      const correct =
        selectedCells.size === GRID_CORRECT.length &&
        GRID_CORRECT.every((cell) => selectedCells.has(cell));
      if (!correct) {
        const msg =
          'Belum tepat. Tandai enam petak yang berada pada irisan dua tahap pewarnaan.';
        play('wrong');
        setFeedback({ message: msg, isSuccess: false });
        setWrongCount((c) => c + 1);
        onRecordWrong({
          step: `${scene.id} · ${scene.label}`,
          prompt: scene.title,
          outcome: 'salah',
          feedback: msg,
          answer: {
            selected: [...selectedCells].map((i) => `Petak ${i + 1}`),
            fields: [],
          },
        });
        return;
      }
    }

    setLocked(true);
    play('correct');
    setFeedback({
      message: scene.success || 'Jawaban tersimpan. Kamu berhasil menyelesaikan Misi 4!',
      isSuccess: true,
    });
  };

  const handleRestart = () => {
    setSceneIndex(0);
    setSelectedChoice('');
    setSelectedCells(new Set());
    setAnswers({});
    setSupportsChecked({});
    setLocked(false);
    setFinished(false);
    setWrongCount(0);
    setFeedback(null);
  };

  const renderStage = () => {
    if (finished) {
      return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-emerald-50 p-6 text-center">
          <span className="text-4xl" aria-hidden="true">🌾</span>
          <h4 className="font-display mt-2 text-xl font-extrabold text-slate-900">
            Kue Festival Panen Siap Dibuat!
          </h4>
          <p className="tabular-nums mt-1 text-sm font-bold text-emerald-800">
            3/5 × 120 kg = 72 kg → 2/3 × 72 kg = 48 kg
          </p>
        </div>
      );
    }

    if (scene.id === 'S17' && scene.variant === 'A') {
      return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-center">
            <span className="text-2xl" aria-hidden="true">🌾</span>
            <p className="mt-1 text-xs font-bold text-amber-800 uppercase">Seluruh Beras</p>
            <p className="tabular-nums font-display mt-1 text-2xl font-extrabold text-slate-900">
              120 kg
            </p>
          </div>
          <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 text-center">
            <span className="text-2xl" aria-hidden="true">🧺</span>
            <p className="mt-1 text-xs font-bold text-sky-800 uppercase">Tahap Pertama</p>
            <p className="tabular-nums font-display mt-1 text-xl font-extrabold text-slate-900">
              3/5 dari 120 kg
            </p>
          </div>
          <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-4 text-center">
            <span className="text-2xl" aria-hidden="true">🍰</span>
            <p className="mt-1 text-xs font-bold text-violet-800 uppercase">Untuk Kue</p>
            <p className="tabular-nums font-display mt-1 text-xl font-extrabold text-slate-900">
              2/3 dari tahap 1
            </p>
          </div>
        </div>
      );
    }

    if (scene.id === 'S17' && scene.variant === 'B') {
      return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                className={`flex flex-col gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
                  locked && choice.value === scene.correct
                    ? 'border-emerald-500 bg-emerald-50'
                    : isPicked
                      ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-200'
                      : 'border-slate-200 bg-white hover:border-amber-400'
                }`}
              >
                {choice.value === 'part-of-part' ? (
                  <div className="w-full rounded-xl bg-amber-50 p-3">
                    <div className="h-4 w-full rounded bg-slate-200">
                      <div className="h-full w-3/5 rounded bg-sky-500" />
                    </div>
                    <div className="mt-2 h-4 w-3/5 rounded bg-sky-200">
                      <div className="h-full w-2/3 rounded bg-violet-600" />
                    </div>
                  </div>
                ) : (
                  <div className="w-full rounded-xl bg-amber-50 p-3">
                    <div className="h-4 w-full rounded bg-slate-200">
                      <div className="h-full w-3/5 rounded bg-sky-500" />
                    </div>
                    <div className="mt-2 h-4 w-full rounded bg-slate-200">
                      <div className="h-full w-2/3 rounded bg-amber-500" />
                    </div>
                  </div>
                )}
                <span className="text-sm font-bold text-slate-900">{choice.label}</span>
              </button>
            );
          })}
        </div>
      );
    }

    if (scene.id === 'S18' && scene.variant === 'A') {
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
          <div className="flex w-full max-w-md items-center justify-between text-xs font-bold text-slate-700">
            <span>3/5 kolom (kolom 1–3)</span>
            <span>2/3 baris (baris 1–2)</span>
          </div>

          <div
            className="grid w-full max-w-md grid-cols-5 gap-2 rounded-2xl border-2 border-amber-300 bg-white p-3"
            role="group"
            aria-label="Kisi 5 kali 3 untuk menandai 6 petak irisan"
          >
            {Array.from({ length: 15 }, (_, index) => {
              const row = Math.floor(index / 5);
              const col = index % 5;
              const isPicked = selectedCells.has(index);
              const isTargetGuide = row < 2 && col < 3;
              return (
                <button
                  key={index}
                  type="button"
                  disabled={locked}
                  onClick={() => toggleGridCell(index)}
                  aria-label={`Petak baris ${row + 1}, kolom ${col + 1}`}
                  aria-pressed={isPicked}
                  className={`flex min-h-[48px] items-center justify-center rounded-xl border-2 font-bold transition-all ${
                    locked && isTargetGuide
                      ? 'border-emerald-600 bg-emerald-500 text-white'
                      : isPicked
                        ? 'border-violet-600 bg-violet-600 text-white ring-2 ring-amber-300'
                        : col < 3
                          ? 'border-sky-300 bg-sky-50 text-sky-700 hover:bg-sky-100'
                          : 'border-slate-200 bg-slate-50 text-slate-400 hover:bg-slate-100'
                  }`}
                >
                  {isPicked ? <Check className="h-5 w-5" aria-hidden="true" /> : null}
                </button>
              );
            })}
          </div>

          {locked && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-2 text-center">
              <p className="tabular-nums font-display text-lg font-extrabold text-emerald-800">
                6/15 = 2/5 dari seluruh beras
              </p>
            </div>
          )}
        </div>
      );
    }

    if (scene.id === 'S18' && scene.variant === 'B') {
      return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 text-center">
            <p className="text-xs font-bold text-sky-800 uppercase">Tahap 1: 3/5 Kolom</p>
            <div className="mx-auto mt-2 grid w-40 grid-cols-5 gap-1">
              {Array.from({ length: 15 }, (_, idx) => (
                <div
                  key={idx}
                  className={`h-6 rounded ${idx % 5 < 3 ? 'bg-sky-500' : 'bg-slate-200'}`}
                />
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-4 text-center">
            <p className="text-xs font-bold text-violet-800 uppercase">
              Tahap 2: 2/3 Baris dari 3/5
            </p>
            <div className="mx-auto mt-2 grid w-40 grid-cols-5 gap-1">
              {Array.from({ length: 15 }, (_, idx) => {
                const r = Math.floor(idx / 5);
                const c = idx % 5;
                return (
                  <div
                    key={idx}
                    className={`h-6 rounded ${
                      r < 2 && c < 3
                        ? 'bg-violet-600'
                        : c < 3
                          ? 'bg-sky-300'
                          : 'bg-slate-200'
                    }`}
                  />
                );
              })}
            </div>
            <p className="tabular-nums mt-2 text-xs font-bold text-violet-900">
              Irisan: 6/15 = 2/5
            </p>
          </div>
        </div>
      );
    }

    if (scene.id === 'S19') {
      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
          <div className="rounded-xl bg-white p-3.5 text-center border border-amber-200">
            <p className="tabular-nums font-display text-sm font-bold text-slate-700 sm:text-base">
              Total Beras: 120 kg · Tahap 1: 3/5 × 120 kg · Tahap 2: 2/3 × hasil tahap 1
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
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
                  className={`min-h-[64px] rounded-2xl border-2 px-4 py-3 text-center font-display text-base font-extrabold transition-all ${
                    locked && choice.value === scene.correct
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                      : isPicked
                        ? 'border-sky-500 bg-sky-100 text-sky-950 ring-2 ring-sky-200'
                        : 'border-slate-200 bg-white text-slate-900 hover:border-amber-400'
                  }`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    // S20 A & B
    return (
      <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
        <label
          htmlFor={`m4-${scene.fieldKey}`}
          className="font-display text-sm font-extrabold text-amber-950"
        >
          {scene.fieldLabel}
        </label>
        <textarea
          id={`m4-${scene.fieldKey}`}
          rows={4}
          maxLength={500}
          disabled={locked}
          value={answers[scene.fieldKey] || ''}
          onChange={(e) => setAnswers((prev) => ({ ...prev, [scene.fieldKey]: e.target.value }))}
          placeholder="Tuliskan penjelasan dan langkah perhitunganmu di sini…"
          className="w-full rounded-xl border border-amber-300 bg-white p-3 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
        />

        {scene.type === 'reflection' && (
          <div className="mt-1 flex flex-col gap-2 border-t border-amber-200 pt-3">
            <p className="text-xs font-bold text-slate-600">
              Checklist bantuan (opsional):
            </p>
            <div className="flex flex-wrap gap-2">
              {scene.supports.map((label, idx) => {
                const checked = Boolean(supportsChecked[idx]);
                return (
                  <label
                    key={label}
                    className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-bold transition-colors ${
                      checked
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={locked}
                      onChange={(e) => {
                        play('click');
                        setSupportsChecked((prev) => ({ ...prev, [idx]: e.target.checked }));
                      }}
                      className="h-4 w-4 accent-emerald-600"
                    />
                    <span>{label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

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
    !requiredAnswerProvided();

  return (
    <MissionShell
      missionBadge="EPISODE 1 · MISI 4"
      missionTitle="Village Harvest Festival"
      missionSubtitle="Gunakan pecahan untuk membantu warga menentukan jumlah beras untuk kue festival."
      stageLabel="VILLAGE HARVEST FESTIVAL"
      stageTip={finished ? 'Misi berhasil diselesaikan' : scene.prompt}
      stageFooter="Model visual dan jumlah beras"
      sceneLabel={`${scene.id} · ${scene.label}`}
      progressLabel={finished ? 'Selesai' : `${sceneIndex + 1} dari ${SCENES.length}`}
      progressPercent={finished ? 100 : ((sceneIndex + 1) / SCENES.length) * 100}
      sceneIcon={finished ? '🏆' : scene.id === 'S20' ? '🌟' : scene.id === 'S17' ? '🔎' : '🧩'}
      kicker={finished ? 'MISI SELESAI' : `MISI 4 · ${scene.id} ${scene.variant}`}
      title={finished ? 'Pahlawan panen desa!' : scene.title}
      description={
        finished
          ? 'Kamu telah menghubungkan cerita dengan model pecahan dan menghitung jumlah beras untuk kue festival.'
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
            ? 'Jawaban tersimpan. Lanjutkan jika sudah siap.'
            : 'Kamu bisa mencoba kembali jika jawaban belum tepat.'
      }
      stageContent={renderStage()}
      panelExtras={
        scene.type !== 'observe' && !finished ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs">
            <div className="flex items-center justify-between font-bold text-slate-700">
              <span>{scene.type === 'grid' ? 'Petak irisan dipilih' : 'Jawaban'}</span>
              <span className="tabular-nums">
                {scene.type === 'grid'
                  ? `${selectedCells.size} / ${GRID_CORRECT.length}`
                  : scene.type === 'choice'
                    ? scene.choices.find((c) => c.value === selectedChoice)?.label || 'Belum dipilih'
                    : locked
                      ? '✓'
                      : ''}
              </span>
            </div>
            <p className="mt-1 text-slate-600">
              {locked
                ? 'Jawaban tepat. Lanjutkan ke tahap berikutnya.'
                : scene.type === 'choice'
                  ? 'Pilih jawaban pada gambar.'
                  : scene.type === 'grid'
                    ? 'Pilih enam petak yang merupakan irisan kedua pecahan.'
                    : 'Tuliskan jawaban singkat pada kolom di atas.'}
            </p>
          </div>
        ) : null
      }
    />
  );
}
