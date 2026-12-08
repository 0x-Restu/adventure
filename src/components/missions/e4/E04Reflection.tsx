import { useEffect, useState } from 'react';
import { Award, BookOpen, Check, Compass, Crown, ShieldCheck, Sparkles, Star, Trophy } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import { DidacticalGatePanel, NpcDialogCard } from '../e3/FractionVisuals';

interface E04ReflectionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
}

const SCENES = [
  {
    id: 'S21',
    tag: 'ORIENT',
    speaker: 'Pemandu Bijak',
    title: 'Orientasi refleksi',
    say: 'Keempat artefak ini menunjukkan perjalanan pemodelanmu.',
    ins: 'Ketuk setiap artefak untuk mengingatnya, lalu mulai refleksi.',
    hint: 'Ketuk artefak',
  },
  {
    id: 'S22',
    tag: 'RECALL',
    speaker: 'Penjaga Lembah',
    title: 'Siklus pemodelan',
    say: 'Bagaimana urutan langkah pemodelan matematika yang tepat?',
    ins: 'Ketuk langkah berurutan dari awal.',
    hint: 'Ketuk berurutan',
  },
  {
    id: 'S23',
    tag: 'KEY POINTS',
    speaker: 'Pemandu Bijak',
    title: 'Poin belajar penting',
    say: 'Pilih semua pernyataan yang sesuai dengan pengalamanmu di Episode 4!',
    ins: 'Pilih semua pernyataan yang benar tentang pemodelan.',
    hint: 'Pilih beberapa',
  },
  {
    id: 'S24',
    tag: 'STRATEGY',
    speaker: 'Penasihat Akademi',
    title: 'Refleksi strategi',
    say: 'Representasi mana yang paling efektif bagimu? Mengapa?',
    ins: 'Pilih satu strategi dan tulis alasan singkat.',
    hint: 'Pilih & jelaskan',
  },
  {
    id: 'S25',
    tag: 'CHALLENGE',
    speaker: 'Penguji Validasi',
    title: 'Tantangan yang dihadapi',
    say: 'Bagian apa yang paling menantang bagimu?',
    ins: 'Pilih satu bagian.',
    hint: 'Pilih jujur',
  },
  {
    id: 'S26',
    tag: 'CONFIDENCE',
    speaker: 'Pemandu Bijak',
    title: 'Cemas dan percaya diri',
    say: 'Jawablah dua pertanyaan berikut tentang perasaanmu!',
    ins: 'Pilih tingkat rasa cemas dan jumlah bintang keyakinan.',
    hint: 'Pilih jujur',
  },
  {
    id: 'S27',
    tag: 'COMMIT',
    speaker: 'Ketua Dewan',
    title: 'Komitmen ke depan',
    say: 'Tuliskan rencana untuk meningkatkan kemampuan pemodelan matematikamu!',
    ins: 'Pilih rencana, lalu tulis satu komitmenmu.',
    hint: 'Pilih & tulis',
  },
  {
    id: 'S28',
    tag: 'COMPLETE',
    speaker: 'Pemandu Bijak',
    title: 'Episode 4 selesai!',
    say: 'Kamu kini lebih siap menghadapi masalah nyata dengan pemodelan matematika!',
    ins: 'Lihat ringkasan, lalu selesaikan episode.',
    hint: 'Ringkasan',
  },
] as const;

const GATE_ITEMS = [
  { id: 'S22', text: 'Urutan proses pemodelan disusun dengan benar' },
  { id: 'S23', text: 'Konsep utama pemodelan diidentifikasi dengan tepat' },
  { id: 'S24', text: 'Strategi model dipilih sesuai konteks dengan alasan' },
] as const;

const S21_ARTIFACTS = [
  { k: 'understand', Icon: BookOpen, label: 'Memahami' },
  { k: 'model', Icon: Compass, label: 'Memodelkan' },
  { k: 'validate', Icon: ShieldCheck, label: 'Memvalidasi' },
  { k: 'decide', Icon: Crown, label: 'Memutuskan' },
] as const;

const S22_LABELS: Record<string, string> = {
  '1': 'Memahami situasi',
  '2': 'Membangun model',
  '3': 'Memvalidasi & merevisi',
  '4': 'Memutuskan',
};

const S22_DISPLAY_ORDER = ['3', '1', '4', '2'] as const;

const S24_STRATEGIES = [
  { k: 'a', label: 'Diagram area' },
  { k: 'b', label: 'Diagram batang' },
  { k: 'c', label: 'Ekspresi simbolik' },
  { k: 'd', label: 'Tabel' },
] as const;

const S25_CHALLENGES = [
  { k: 'a', label: 'Memahami situasi' },
  { k: 'b', label: 'Memilih informasi' },
  { k: 'c', label: 'Membangun model' },
  { k: 'd', label: 'Menghitung' },
  { k: 'e', label: 'Memvalidasi hasil' },
  { k: 'f', label: 'Mengambil keputusan' },
] as const;

const S27_PLANS = [
  { k: 'a', label: 'Membaca situasi lebih teliti' },
  { k: 'b', label: 'Mencoba lebih dari satu model' },
  { k: 'c', label: 'Memeriksa kewajaran hasil' },
  { k: 'd', label: 'Berdiskusi dan meminta umpan balik' },
] as const;

export function E04Reflection({ onComplete, onRecordWrong, onBackToMap }: E04ReflectionProps) {
  const { play, setTheme } = useGameAudio();

  useEffect(() => {
    setTheme('calm');
    return () => setTheme('adventure');
  }, [setTheme]);

  const [sceneIndex, setSceneIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [passed, setPassed] = useState<Set<string>>(() => new Set());
  const [mode, setMode] = useState<'check' | 'next'>('check');
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // S21
  const [s21Done, setS21Done] = useState<Set<string>>(() => new Set());
  // S22
  const [s22Seq, setS22Seq] = useState<string[]>([]);
  // S23
  const [s23Sel, setS23Sel] = useState<Set<string>>(() => new Set());
  // S24
  const [s24Strat, setS24Strat] = useState('');
  const [s24Note, setS24Note] = useState('');
  // S25
  const [s25Chall, setS25Chall] = useState('');
  const [s25Note, setS25Note] = useState('');
  // S26
  const [s26Anx, setS26Anx] = useState('');
  const [s26Conf, setS26Conf] = useState('');
  // S27
  const [s27Plans, setS27Plans] = useState<Set<string>>(() => new Set());
  const [s27Commit, setS27Commit] = useState('');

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
    const earned = attemptIndex === 1 ? 10 : 5;
    const nextScore = Math.min(80, score + earned);
    setScore(nextScore);
    setPassed((prev) => new Set(prev).add(scene.id));
    setMode('next');
    play(sceneIndex === SCENES.length - 1 ? 'complete' : 'correct');
    setFeedback({ message: msg, isSuccess: true });
  };

  const stratLabel = S24_STRATEGIES.find((s) => s.k === s24Strat)?.label ?? '-';
  const challLabel = S25_CHALLENGES.find((c) => c.k === s25Chall)?.label ?? '-';
  const planLabels = S27_PLANS.filter((p) => s27Plans.has(p.k)).map((p) => p.label);

  const handleAction = () => {
    if (finished) {
      onBackToMap();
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
          `Refleksi Episode 4 selesai (${score}/80). Strategi: ${stratLabel} · Tantangan: ${challLabel} · Cemas: ${s26Anx || '-'}/5 · Keyakinan: ${s26Conf || '-'}/5 · Rencana: ${planLabels.join(', ') || '-'}.`,
          [
            'Menyusun kembali siklus pemodelan matematika (Memahami–Memodelkan–Validasi–Memutuskan)',
            `Strategi pemodelan pilihan: ${stratLabel}`,
            `Komitmen belajar: ${s27Commit.trim() || planLabels.join(', ') || 'Terus berlatih pemodelan'}`,
          ],
        );
      }
      return;
    }

    setTries((prev) => prev + 1);

    if (scene.id === 'S21') {
      passScene('Siap! Mari tinjau perjalanan pemodelanmu langkah demi langkah.');
      return;
    }

    if (scene.id === 'S22') {
      if (s22Seq.length < 4) {
        recordFail('Susun keempat langkah dulu, ya.', s22Seq.map((k) => S22_LABELS[k]));
        return;
      }
      if (s22Seq.join('') === '1234') {
        passScene(
          'Tepat! Urutanmu menunjukkan bahwa pemodelan adalah siklus: pahami, bangun, validasi atau revisi, lalu putuskan.',
        );
      } else {
        recordFail(
          'Hampir. Model dibangun setelah situasi dipahami, dan validasi dilakukan sebelum keputusan diambil.',
          s22Seq.map((k) => S22_LABELS[k]),
        );
      }
      return;
    }

    if (scene.id === 'S23') {
      const joined = [...s23Sel].sort().join('|');
      if (joined === 'a|b|d') {
        passScene(
          'Bagus! Model yang baik menghubungkan situasi dengan matematika; hasil divalidasi, dan keputusan diambil dengan alasan.',
        );
      } else if (joined.includes('c') || joined.includes('e')) {
        recordFail(
          'Ada pernyataan yang belum tepat. Ingat: model bisa direvisi, dan situasi harus dipahami sebelum menghitung.',
          [...s23Sel],
        );
      } else {
        recordFail('Masih ada pernyataan benar yang belum kamu pilih.', [...s23Sel]);
      }
      return;
    }

    if (scene.id === 'S24') {
      if (!s24Strat) {
        recordFail('Pilih satu strategi dulu, ya.', []);
        return;
      }
      if (s24Note.trim().length < 8) {
        recordFail('Tulis alasanmu sedikit lebih panjang, ya.', [stratLabel], [
          { label: 'Alasan', value: s24Note.trim() || '(kosong)' },
        ]);
        return;
      }
      passScene(
        'Alasanmu masuk akal! Strategi yang cocok membantu kita memahami dan memeriksa situasi dengan lebih mudah.',
      );
      return;
    }

    if (scene.id === 'S25') {
      if (!s25Chall) {
        recordFail('Pilih satu bagian dulu, ya.', []);
        return;
      }
      passScene(
        'Terima kasih sudah jujur. Mengetahui bagian yang menantang membantumu berlatih dengan lebih tepat.',
      );
      return;
    }

    if (scene.id === 'S26') {
      if (!s26Anx || !s26Conf) {
        recordFail('Jawab kedua pertanyaan dulu, ya.', [s26Anx || '-', s26Conf || '-']);
        return;
      }
      passScene(
        Number(s26Anx) >= 4
          ? 'Terima kasih sudah jujur. Rasa cemas itu wajar; latihan dan langkah bertahap akan membantumu.'
          : 'Terima kasih sudah berbagi perasaanmu!',
      );
      return;
    }

    if (scene.id === 'S27') {
      if (s27Plans.size === 0) {
        recordFail('Pilih minimal satu rencana dulu, ya.', []);
        return;
      }
      if (s27Commit.trim().length < 8) {
        recordFail('Tuliskan komitmenmu sedikit lebih panjang, ya.', planLabels, [
          { label: 'Komitmen', value: s27Commit.trim() || '(kosong)' },
        ]);
        return;
      }
      passScene('Rencana yang bagus! Komitmen yang konkret membantumu terus berkembang.');
      return;
    }

    if (scene.id === 'S28') {
      passScene(
        'Luar biasa! Kamu menguasai proses pemodelan matematika dari memahami sampai memutuskan.',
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
    setS21Done(new Set());
    setS22Seq([]);
    setS23Sel(new Set());
    setS24Strat('');
    setS24Note('');
    setS25Chall('');
    setS25Note('');
    setS26Anx('');
    setS26Conf('');
    setS27Plans(new Set());
    setS27Commit('');
  };

  const renderStage = () => {
    if (finished) {
      return (
        <div className="flex flex-col items-center gap-2.5 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-sky-50 p-4 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 shadow-xs">
            <Trophy className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="font-display text-xl font-extrabold text-slate-900">
            Episode 4 Selesai!
          </h3>
          <p className="max-w-lg text-xs leading-relaxed text-slate-700 sm:text-sm">
            Kamu memahami masalah, membangun dan memvalidasi model, lalu mengambil keputusan tepat.
          </p>
          <div className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-1.5 text-sm font-extrabold text-amber-800 shadow-xs">
            <Sparkles className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <span>Skor refleksi: {score} / 80</span>
          </div>
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white/90 p-2.5 text-left text-[11px] font-semibold text-slate-700">
            <p>
              <strong>Strategi:</strong> {stratLabel} · <strong>Tantangan:</strong> {challLabel}
            </p>
            <p className="mt-0.5">
              <strong>Cemas:</strong> {s26Anx || '-'}/5 · <strong>Keyakinan:</strong>{' '}
              {s26Conf || '-'}/5 · <strong>Rencana:</strong> {planLabels.join(', ') || '-'}
            </p>
          </div>
        </div>
      );
    }

    if (scene.id === 'S21') {
      return (
        <div className="flex flex-col gap-3">
          <div className="rounded-xl border border-amber-200 bg-amber-50/75 px-3 py-2 text-xs font-bold text-amber-950 sm:text-sm">
            Kamu telah menyelesaikan 4 misi! Mari refleksikan perjalananmu.
          </div>

          <div className="grid grid-cols-4 gap-2">
            {S21_ARTIFACTS.map(({ k, Icon, label }) => {
              const done = s21Done.has(k);
              return (
                <button
                  key={k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS21Done((prev) => {
                      const next = new Set(prev);
                      if (next.has(k)) next.delete(k);
                      else next.add(k);
                      return next;
                    });
                  }}
                  className={`flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-xl border-2 p-2 text-center transition-all ${
                    done
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-950 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                  }`}
                >
                  <Icon className="h-5 w-5 text-amber-700" aria-hidden="true" />
                  <span className="text-xs font-extrabold">{label}</span>
                  {done && <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (scene.id === 'S22') {
      return (
        <div className="flex flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-2">
            {S22_DISPLAY_ORDER.map((k) => {
              const orderIdx = s22Seq.indexOf(k);
              const selected = orderIdx > -1;
              return (
                <button
                  key={k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setFeedback(null);
                    setS22Seq((prev) =>
                      prev.includes(k) ? prev.filter((item) => item !== k) : [...prev, k],
                    );
                  }}
                  className={`flex min-h-[40px] items-center justify-between gap-2 rounded-xl border-2 px-3 py-1.5 text-left text-xs font-bold transition-all sm:text-sm ${
                    selected
                      ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                  }`}
                >
                  <span>{S22_LABELS[k]}</span>
                  {selected && (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-600 text-[10px] font-extrabold text-white">
                      {orderIdx + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[0, 1, 2, 3].map((slotIdx) => {
              const k = s22Seq[slotIdx];
              return (
                <div
                  key={slotIdx}
                  className={`flex min-h-[36px] items-center rounded-xl border px-2.5 py-1.5 text-xs font-bold ${
                    k
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                      : 'border-dashed border-slate-300 bg-slate-50 text-slate-500'
                  }`}
                >
                  <span>
                    {slotIdx + 1}. {k ? S22_LABELS[k] : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (scene.id === 'S23') {
      return (
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {[
              { k: 'a', label: 'Model menghubungkan situasi nyata dengan matematika.' },
              { k: 'b', label: 'Hasil perhitungan perlu divalidasi terhadap konteks.' },
              { k: 'c', label: 'Model pertama selalu benar dan tidak perlu direvisi.' },
              { k: 'd', label: 'Keputusan harus didukung model dan alasan yang jelas.' },
              { k: 'e', label: 'Menghitung saja cukup tanpa memahami situasi.' },
            ].map((item) => {
              const selected = s23Sel.has(item.k);
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setFeedback(null);
                    setS23Sel((prev) => {
                      const next = new Set(prev);
                      if (next.has(item.k)) next.delete(item.k);
                      else next.add(item.k);
                      return next;
                    });
                  }}
                  className={`min-h-[38px] rounded-xl border-2 px-3 py-1.5 text-left text-xs font-bold transition-all ${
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

    if (scene.id === 'S24') {
      return (
        <div className="flex flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-2">
            {S24_STRATEGIES.map((item) => {
              const selected = s24Strat === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS24Strat(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[38px] rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition-all sm:text-sm ${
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

          <textarea
            rows={2}
            disabled={mode === 'next'}
            value={s24Note}
            onChange={(e) => {
              setS24Note(e.target.value);
              setFeedback(null);
            }}
            placeholder="Strategi itu membantuku karena …"
            className="w-full rounded-xl border-2 border-slate-200 bg-white p-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none sm:text-sm"
          />
        </div>
      );
    }

    if (scene.id === 'S25') {
      return (
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {S25_CHALLENGES.map((item) => {
              const selected = s25Chall === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS25Chall(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[38px] rounded-xl border-2 px-2.5 py-1.5 text-left text-xs font-bold transition-all ${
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

          <input
            type="text"
            disabled={mode === 'next'}
            value={s25Note}
            onChange={(e) => setS25Note(e.target.value)}
            placeholder="Mengapa bagian itu terasa sulit? (opsional)"
            className="h-10 w-full rounded-xl border-2 border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none sm:text-sm"
          />
        </div>
      );
    }

    if (scene.id === 'S26') {
      return (
        <div className="flex flex-col gap-2.5">
          <div>
            <p className="mb-1 text-xs font-extrabold text-slate-800">
              Seberapa cemas kamu saat menghadapi masalah pemodelan?
            </p>
            <div className="grid grid-cols-5 gap-1.5">
              {['Tenang', 'Santai', 'Biasa', 'Agak cemas', 'Cemas'].map((label, idx) => {
                const key = String(idx + 1);
                const selected = s26Anx === key;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={mode === 'next'}
                    onClick={() => {
                      play('click');
                      setS26Anx(key);
                      setFeedback(null);
                    }}
                    className={`flex min-h-[42px] flex-col items-center justify-center rounded-xl border-2 px-1 py-1 text-[11px] font-extrabold transition-all ${
                      selected
                        ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-amber-300'
                    }`}
                  >
                    <span>{key}</span>
                    <span className="text-[10px] font-bold">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-1 text-xs font-extrabold text-slate-800">
              Seberapa yakin kamu bisa menyelesaikan masalah pemodelan?
            </p>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => {
                const key = String(n);
                const selected = s26Conf === key;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={mode === 'next'}
                    aria-label={`${n} bintang`}
                    onClick={() => {
                      play('star');
                      setS26Conf(key);
                      setFeedback(null);
                    }}
                    className={`flex min-h-[40px] items-center justify-center gap-0.5 rounded-xl border-2 px-1 py-1 text-xs font-bold transition-all ${
                      selected
                        ? 'border-amber-500 bg-amber-50 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-amber-300'
                    }`}
                  >
                    {Array.from({ length: n }, (_, i) => (
                      <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-500" aria-hidden="true" />
                    ))}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    if (scene.id === 'S27') {
      return (
        <div className="flex flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-1.5">
            {S27_PLANS.map((item) => {
              const selected = s27Plans.has(item.k);
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setFeedback(null);
                    setS27Plans((prev) => {
                      const next = new Set(prev);
                      if (next.has(item.k)) next.delete(item.k);
                      else next.add(item.k);
                      return next;
                    });
                  }}
                  className={`min-h-[38px] rounded-xl border-2 px-2.5 py-1.5 text-left text-xs font-bold transition-all ${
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

          <textarea
            rows={2}
            disabled={mode === 'next'}
            value={s27Commit}
            onChange={(e) => {
              setS27Commit(e.target.value);
              setFeedback(null);
            }}
            placeholder="Saya akan …"
            className="w-full rounded-xl border-2 border-slate-200 bg-white p-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none sm:text-sm"
          />
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-3">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/75 px-3 py-2 text-xs font-bold text-emerald-950 sm:text-sm">
          Episode 4 Selesai!
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {['Memahami', 'Memodelkan', 'Memvalidasi', 'Memutuskan', 'Refleksi'].map((label) => (
            <div
              key={label}
              className="flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50/80 p-1.5 text-center"
            >
              <Award className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span className="text-[11px] font-extrabold text-emerald-950">{label}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE 4 · RUANG REFLEKSI"
      missionTitle="Ruang Kebijaksanaan Model"
      stageLabel={scene.tag}
      stageTip={scene.hint}
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1} dari ${SCENES.length} · Skor ${score}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      kicker={scene.tag}
      title={finished ? 'Episode 4 Selesai!' : scene.title}
      description={finished ? 'Luar biasa! Sampai jumpa di Episode 5.' : scene.ins}
      feedback={feedback}
      actionLabel={
        finished
          ? 'Kembali ke peta misi'
          : mode === 'next'
            ? sceneIndex < SCENES.length - 1
              ? 'Lanjut'
              : 'Selesaikan refleksi'
            : 'Periksa jawaban'
      }
      onAction={handleAction}
      onRestart={handleRestart}
      onBackToMap={onBackToMap}
      showBackToMapButton
      stageContent={renderStage()}
      panelExtras={
        <div className="flex flex-col gap-2">
          <NpcDialogCard speaker={scene.speaker} text={scene.say} />
          <DidacticalGatePanel
            title="Indikator Keberhasilan Refleksi"
            items={GATE_ITEMS}
            passedIds={passed}
          />
        </div>
      }
    />
  );
}
