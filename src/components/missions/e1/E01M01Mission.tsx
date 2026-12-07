import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from './MissionShell';

interface E01M01MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
}

type SelectedHalf = 'left' | 'top' | null;

const SCENES = [
  {
    label: 'ADEGAN 02',
    kicker: 'MISI 1 · MEMILIH BAGIAN',
    icon: '🧭',
    title: 'Berapa bagian taman yang bisa kita pilih?',
    description:
      'Pilih 8 petak pada taman. Bagian yang benar bisa berada di sisi kiri atau bagian atas, yang sama besar dengan setengah taman.',
    total: 8,
    caption: 'Setiap petak bernilai 1/16 taman',
  },
  {
    label: 'ADEGAN 03',
    kicker: 'MISI 2 · SETENGAH DARI SETENGAH',
    icon: '🔎',
    title: 'Sekarang, pilih setengah dari bagian itu',
    description: 'Dari 8 petak yang sudah dipilih, pilih 4 petak.',
    total: 4,
    caption: 'Pilih setengah dari 8 petak terpilih',
  },
  {
    label: 'ADEGAN 04',
    kicker: 'MISI 3 · MENEMUKAN IRISAN',
    icon: '✨',
    title: 'Empat petak dari seluruh taman',
    description:
      'Lihat petak ungu yang merupakan setengah dari setengah taman. Pecahan apa yang ditunjukkannya?',
    total: 4,
    caption: 'Bagian ungu adalah irisan dari dua pilihan',
  },
  {
    label: 'ADEGAN 05',
    kicker: 'MISI 4 · REFLEKSI',
    icon: '🌻',
    title: 'Apa yang sudah kamu temukan?',
    description:
      'Perjalanan kita: 1/2 dari taman, lalu setengah dari 1/2, menghasilkan 1/4 taman.',
    total: 4,
    caption: 'Seluruh taman → setengah → seperempat',
  },
] as const;

function cellId(row: number, col: number): number {
  return row * 4 + col;
}

function matchesPattern(
  set: Set<number>,
  pattern: (row: number, col: number) => boolean,
): boolean {
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      if (set.has(cellId(row, col)) !== pattern(row, col)) return false;
    }
  }
  return true;
}

export function E01M01Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
}: E01M01MissionProps) {
  const { play } = useGameAudio();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [selected, setSelected] = useState<Set<number>>(() => new Set());
  const [selectedHalf, setSelectedHalf] = useState<SelectedHalf>(null);
  const [locked, setLocked] = useState(false);
  const [actionMode, setActionMode] = useState<'default' | 'continue' | 'retry' | 'restart'>('default');
  const [pickedFraction, setPickedFraction] = useState<string | null>(null);
  const [answeredFraction, setAnsweredFraction] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  const scene = SCENES[sceneIndex];
  const isCompletedScreen = actionMode === 'restart' && sceneIndex === 3 && locked;

  const isCellAllowed = (row: number, col: number): boolean => {
    if (sceneIndex === 0) return true;
    if (sceneIndex === 1) {
      return selectedHalf === 'top' ? row < 2 : col < 2;
    }
    return false;
  };

  const evaluateSelection = (candidate: Set<number>): boolean => {
    if (candidate.size !== scene.total) return false;
    if (sceneIndex === 0) {
      return (
        matchesPattern(candidate, (_r, col) => col < 2) ||
        matchesPattern(candidate, (row) => row < 2)
      );
    }
    return matchesPattern(candidate, (row, col) => row < 2 && col < 2);
  };

  const finalizeValidSelection = (candidate: Set<number>) => {
    setLocked(true);
    if (sceneIndex === 0) {
      const half: SelectedHalf = matchesPattern(candidate, (_r, col) => col < 2) ? 'left' : 'top';
      setSelectedHalf(half);
      setFeedback({
        message: 'Benar! 8 dari 16 petak adalah setengah taman (1/2).',
        isSuccess: true,
      });
    } else {
      setFeedback({
        message: 'Tepat! Setengah dari 8 petak adalah 4 petak: 1/4 dari seluruh taman.',
        isSuccess: true,
      });
    }
    play('correct');
    setActionMode('continue');
  };

  const toggleCell = (row: number, col: number) => {
    if (locked || sceneIndex > 1 || !isCellAllowed(row, col)) return;
    const id = cellId(row, col);
    const next = new Set(selected);
    if (next.has(id)) {
      next.delete(id);
      play('click');
    } else if (next.size < scene.total) {
      next.add(id);
      play('snap');
    } else {
      play('hint');
    }
    setSelected(next);
    setFeedback(null);

    if (evaluateSelection(next)) {
      finalizeValidSelection(next);
    }
  };

  const handleCheckSelection = () => {
    if (locked) return;
    const labels = [...selected]
      .sort((a, b) => a - b)
      .map((id) => `Petak (${Math.floor(id / 4) + 1},${(id % 4) + 1})`);

    if (sceneIndex === 0 && selected.size < scene.total) {
      const msg =
        'Coba bagi taman menjadi dua bagian yang sama besar. Pilih petak pada satu bagian, lalu periksa lagi pilihanmu.';
      play('hint');
      setFeedback({ message: msg, isSuccess: false });
      setWrongCount((c) => c + 1);
      onRecordWrong({
        step: scene.label,
        prompt: scene.title,
        outcome: 'belum lengkap',
        feedback: msg,
        answer: { selected: labels, fields: [] },
      });
      return;
    }

    if (sceneIndex === 1 && selected.size < scene.total) {
      const msg =
        'Pilih satu dari dua kelompok sama banyak pada bagian yang sudah ditandai. Gunakan baris taman untuk membandingkan kelompoknya.';
      play('hint');
      setFeedback({ message: msg, isSuccess: false });
      setWrongCount((c) => c + 1);
      onRecordWrong({
        step: scene.label,
        prompt: scene.title,
        outcome: 'belum lengkap',
        feedback: msg,
        answer: { selected: labels, fields: [] },
      });
      return;
    }

    if (selected.size !== scene.total) return;

    if (!evaluateSelection(selected)) {
      const msg =
        sceneIndex === 1
          ? 'Periksa lagi apakah pilihanmu membentuk satu dari dua kelompok sama banyak pada bagian yang ditandai.'
          : 'Coba periksa susunan pilihanmu. Apakah petak-petak itu membentuk bagian taman yang sama besar? Gunakan garis taman untuk membandingkannya.';
      play('wrong');
      setFeedback({ message: msg, isSuccess: false });
      setWrongCount((c) => c + 1);
      onRecordWrong({
        step: scene.label,
        prompt: scene.title,
        outcome: 'salah',
        feedback: msg,
        answer: { selected: labels, fields: [] },
      });
      return;
    }

    finalizeValidSelection(selected);
  };

  const handleChooseFraction = (value: string) => {
    if (sceneIndex !== 2 || answeredFraction) return;
    setPickedFraction(value);
    setAnsweredFraction(true);
    if (value === '1/4') {
      play('correct');
      setFeedback({
        message: 'Betul! 4 dari 16 petak adalah 1/4 taman.',
        isSuccess: true,
      });
      setActionMode('continue');
    } else {
      const msg = 'Belum tepat. Hitung kembali: 4 petak dari total 16 petak.';
      play('wrong');
      setFeedback({ message: msg, isSuccess: false });
      setWrongCount((c) => c + 1);
      onRecordWrong({
        step: scene.label,
        prompt: '4 dari 16 petak sama dengan…',
        outcome: 'salah',
        feedback: msg,
        answer: { selected: [value], fields: [], clicked: value },
      });
      setActionMode('retry');
    }
  };

  const handleCompleteMission = () => {
    const trimmed = reflectionText.trim();
    if (trimmed.length < 3) {
      const msg = 'Tulis satu kalimat singkat tentang cara kamu menemukan jawabannya.';
      play('hint');
      setFeedback({ message: msg, isSuccess: false });
      return;
    }

    setLocked(true);
    setActionMode('restart');
    const summaryText =
      'Misi selesai! Kamu berhasil menemukan bahwa 1/2 dari 1/2 taman adalah 1/4. 🌟';
    setFeedback({ message: summaryText, isSuccess: true });
    play('complete');

    const finalScore = Math.max(70, 100 - wrongCount * 5);
    onComplete(
      finalScore,
      `Menemukan 1/2 × 1/2 = 1/4 pada taman 4×4. Refleksi: "${trimmed}"`,
      ['Memilih bagian setengah taman (8/16)', 'Menemukan setengah dari setengah (4/16 = 1/4)'],
    );
  };

  const handleRestart = () => {
    setSceneIndex(0);
    setSelected(new Set());
    setSelectedHalf(null);
    setLocked(false);
    setActionMode('default');
    setPickedFraction(null);
    setAnsweredFraction(false);
    setReflectionText('');
    setWrongCount(0);
    setFeedback(null);
  };

  const handlePrimaryAction = () => {
    if (actionMode === 'continue') {
      play('whoosh');
      setSceneIndex((prev) => prev + 1);
      setSelected(new Set());
      setLocked(false);
      setActionMode('default');
      setPickedFraction(null);
      setAnsweredFraction(false);
      setFeedback(null);
      return;
    }
    if (actionMode === 'retry') {
      play('click');
      setAnsweredFraction(false);
      setPickedFraction(null);
      setFeedback(null);
      setActionMode('default');
      return;
    }
    if (actionMode === 'restart') {
      play('click');
      handleRestart();
      return;
    }
    if (sceneIndex < 2) {
      handleCheckSelection();
    } else if (sceneIndex === 3) {
      handleCompleteMission();
    }
  };

  const dynamicDescription = useMemo(() => {
    if (isCompletedScreen) {
      return 'Kamu sudah menyelesaikan seluruh misi. Hebat sekali!';
    }
    if (sceneIndex === 1) {
      return selectedHalf === 'top'
        ? 'Dari 8 petak pada bagian atas, pilih 4 petak di sisi kiri.'
        : 'Dari 8 petak pada bagian kiri, pilih 4 petak di bagian atas.';
    }
    return scene.description;
  }, [isCompletedScreen, sceneIndex, selectedHalf, scene.description]);

  const actionLabel = useMemo(() => {
    if (actionMode === 'continue') {
      return sceneIndex === 2 ? 'Lanjut ke refleksi' : 'Lanjutkan misi';
    }
    if (actionMode === 'retry') return 'Coba lagi';
    if (actionMode === 'restart') return 'Main lagi';
    if (sceneIndex < 2) return 'Periksa pilihan';
    if (sceneIndex === 2) return 'Pilih jawaban dulu';
    return reflectionText.trim().length < 3 ? 'Tulis refleksimu dulu' : 'Selesaikan misi';
  }, [actionMode, sceneIndex, reflectionText]);

  const actionDisabled =
    actionMode === 'default' &&
    ((sceneIndex === 2 && !answeredFraction) ||
      (sceneIndex === 3 && reflectionText.trim().length < 3));

  const gardenStage = (
    <div className="flex flex-col gap-3">
      {/* Garden 4x4 Interactive Plot */}
      <div className="relative overflow-hidden rounded-2xl border-4 border-amber-700/80 bg-gradient-to-b from-emerald-600 to-emerald-800 p-3 shadow-inner sm:p-4">
        <div className="grid grid-cols-4 gap-2 sm:gap-2.5" role="group" aria-label="16 petak taman yang dapat dipilih">
          {Array.from({ length: 16 }, (_, id) => {
            const row = Math.floor(id / 4);
            const col = id % 4;
            const isPicked = selected.has(id);
            const allowed = isCellAllowed(row, col);

            // Overlay states for Scene 1 (showing first half), Scene 2 (purple intersection), Scene 3 (journey visual)
            const inFirstHalf =
              selectedHalf === 'top' ? row < 2 : col < 2;
            const isQuarterIntersection = row < 2 && col < 2;

            let tileStyle =
              'border-emerald-300/60 bg-emerald-500/85 hover:bg-emerald-400 text-white';

            if (sceneIndex === 0) {
              if (locked && isPicked) {
                tileStyle = 'border-amber-200 bg-teal-500 text-white ring-2 ring-amber-300';
              } else if (isPicked) {
                tileStyle = 'border-amber-200 bg-amber-400 text-slate-900 ring-2 ring-white scale-[0.98]';
              }
            } else if (sceneIndex === 1) {
              if (!allowed) {
                tileStyle = 'border-emerald-900/40 bg-emerald-900/50 text-emerald-300/50 opacity-55 cursor-not-allowed';
              } else if (locked && isPicked) {
                tileStyle =
                  selectedHalf === 'top'
                    ? 'border-amber-100 bg-amber-400 text-slate-900 ring-2 ring-white'
                    : 'border-violet-200 bg-violet-600 text-white ring-2 ring-amber-200';
              } else if (isPicked) {
                tileStyle = 'border-white bg-violet-500 text-white ring-2 ring-amber-300 scale-[0.98]';
              } else {
                tileStyle = 'border-teal-200 bg-teal-500/90 hover:bg-teal-400 text-white';
              }
            } else {
              // Scene 2 & 3: reveal visual overlay of 1/2 and 1/4 intersection
              if (isQuarterIntersection) {
                tileStyle =
                  selectedHalf === 'top' && sceneIndex === 2
                    ? 'border-amber-200 bg-amber-400 text-slate-900 ring-2 ring-white'
                    : 'border-violet-200 bg-violet-600 text-white ring-2 ring-amber-200';
              } else if (inFirstHalf) {
                tileStyle = 'border-teal-300/70 bg-teal-500/70 text-white/90';
              } else {
                tileStyle = 'border-emerald-900/30 bg-emerald-800/55 text-emerald-200/60';
              }
            }

            return (
              <button
                key={id}
                type="button"
                disabled={locked || sceneIndex > 1 || !allowed}
                onClick={() => toggleCell(row, col)}
                aria-label={`Petak baris ${row + 1}, kolom ${col + 1}`}
                aria-pressed={isPicked}
                className={`relative flex min-h-[54px] flex-col items-center justify-center rounded-xl border-2 text-xs font-bold transition-all sm:min-h-[68px] ${tileStyle}`}
              >
                {isPicked || (sceneIndex >= 2 && isQuarterIntersection) ? (
                  <Check className="h-5 w-5 shrink-0" aria-hidden="true" />
                ) : (
                  <span className="text-base leading-none" aria-hidden="true">
                    {id % 3 === 0 ? '🌱' : id % 3 === 1 ? '🌼' : '🌿'}
                  </span>
                )}
                <span className="tabular-nums mt-0.5 text-[10px] opacity-85">1/16</span>
              </button>
            );
          })}
        </div>

        {sceneIndex === 3 && (
          <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-white/95 p-2.5 text-center text-xs font-bold text-slate-800">
            <div className="rounded-lg bg-emerald-50 p-2">
              <p className="text-emerald-800">Seluruh Taman</p>
              <p className="tabular-nums font-display text-sm text-slate-900">16/16 = 1</p>
            </div>
            <div className="rounded-lg bg-teal-50 p-2">
              <p className="text-teal-800">Bagian Pertama</p>
              <p className="tabular-nums font-display text-sm text-slate-900">8/16 = 1/2</p>
            </div>
            <div className="rounded-lg bg-violet-50 p-2">
              <p className="text-violet-800">Setengah dari 1/2</p>
              <p className="tabular-nums font-display text-sm text-violet-900">4/16 = 1/4</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm bg-amber-400 border border-amber-600" />
          <span>Petak pilihanmu</span>
        </span>
        {sceneIndex >= 2 && (
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-sm bg-violet-600" />
            <span>Irisan (4 dari 16 petak)</span>
          </span>
        )}
      </div>
    </div>
  );

  const panelExtras = (
    <div className="flex flex-col gap-3">
      {sceneIndex === 1 && (
        <div className="rounded-2xl border border-sky-200 bg-sky-50/80 p-3.5 text-xs font-semibold text-sky-900">
          {selected.size === scene.total
            ? 'Semua petak sudah dipilih. Periksa jawabanmu!'
            : 'Pilih satu dari dua kelompok sama banyak pada bagian yang sudah ditandai.'}
        </div>
      )}

      {sceneIndex === 2 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-bold text-slate-800">4 dari 16 petak sama dengan…</p>
          <div className="grid grid-cols-3 gap-2">
            {(['1/2', '1/4', '1/8'] as const).map((val) => {
              const isPicked = pickedFraction === val;
              const isCorrect = isPicked && val === '1/4' && feedback?.isSuccess;
              return (
                <button
                  key={val}
                  type="button"
                  disabled={answeredFraction}
                  onClick={() => handleChooseFraction(val)}
                  aria-pressed={isPicked}
                  className={`tabular-nums min-h-[48px] rounded-xl border-2 font-display text-lg font-extrabold transition-all active:scale-95 ${
                    isCorrect
                      ? 'border-emerald-500 bg-emerald-600 text-white'
                      : isPicked
                        ? 'border-rose-400 bg-rose-50 text-rose-900'
                        : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-sky-400 hover:bg-sky-50'
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {sceneIndex === 3 && !isCompletedScreen && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="m1-reflection-answer" className="text-sm font-bold text-slate-800">
            Ceritakan dengan singkat: bagaimana kamu tahu jawabannya?
          </label>
          <textarea
            id="m1-reflection-answer"
            rows={3}
            maxLength={240}
            value={reflectionText}
            onChange={(e) => setReflectionText(e.target.value)}
            placeholder="Contoh: Dari 16 petak, setengahnya 8 petak, lalu setengahnya lagi 4 petak..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50/70 p-3 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20"
          />
        </div>
      )}
    </div>
  );

  return (
    <MissionShell
      missionBadge="EPISODE 1 · MISI 1"
      missionTitle="The Lost Garden · Kebun Pecahan"
      missionSubtitle="Pilih petak, temukan bagian taman, dan buktikan bahwa pecahan bisa terlihat."
      stageLabel="TAMAN 4 × 4"
      stageTip={sceneIndex < 2 ? 'Ketuk petak untuk memilih' : 'Amati taman lalu jawab'}
      stageFooter={scene.caption}
      sceneLabel={scene.label}
      progressLabel={isCompletedScreen ? 'Selesai' : `${sceneIndex + 1} dari ${SCENES.length}`}
      progressPercent={isCompletedScreen ? 100 : ((sceneIndex + 1) / SCENES.length) * 100}
      sceneIcon={isCompletedScreen ? '🏆' : scene.icon}
      kicker={isCompletedScreen ? 'MISI SELESAI' : scene.kicker}
      title={isCompletedScreen ? 'Penjaga taman pecahan!' : scene.title}
      description={dynamicDescription}
      feedback={feedback}
      actionLabel={actionLabel}
      actionDisabled={actionDisabled}
      onAction={handlePrimaryAction}
      onRestart={handleRestart}
      onBackToMap={onBackToMap}
      showBackToMapButton={isCompletedScreen}
      tinyNote={
        sceneIndex < 2
          ? 'Kamu bisa mengubah pilihan sebelum memeriksa jawaban.'
          : sceneIndex === 2
            ? 'Pilih jawaban yang menurutmu tepat.'
            : 'Jawabanmu digunakan untuk refleksi di layar ini.'
      }
      stageContent={gardenStage}
      panelExtras={panelExtras}
    />
  );
}
