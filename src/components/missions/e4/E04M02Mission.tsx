import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import { DidacticalGatePanel, NpcDialogCard, StackedFrac } from '../e3/FractionVisuals';

interface E04M02MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
  onNextMission?: () => void;
}

const SCENES = [
  {
    id: 'S06',
    tag: 'CHECK',
    speaker: 'Penguji Validasi',
    avatar: '🧪',
    icon: '🔎',
    title: 'Jawaban yang mencurigakan',
    say: 'Model ini menghasilkan ¾ × 5/4 = 15/16, padahal konteksnya meminta bagian dari ¾ lahan. Menurutmu, apakah hasil ini masuk akal?',
    ins: 'Nilai kewajaran hasilnya, lalu pilih alasannya.',
    hint: 'Periksa kewajaran',
  },
  {
    id: 'S07',
    tag: 'ANALYZE',
    speaker: 'Penjaga Lembah',
    avatar: '🌾',
    icon: '🧭',
    title: 'Periksa struktur model',
    say: 'Periksa model dengan konteks! Bagian mana yang tidak sesuai?',
    ins: 'Pilih bagian yang tidak sesuai dan alasannya.',
    hint: 'Cocokkan dengan konteks',
  },
  {
    id: 'S08',
    tag: 'REVISE',
    speaker: 'Pustakawan',
    avatar: '📚',
    icon: '🛠️',
    title: 'Perbaiki modelnya',
    say: 'Sekarang, perbaiki model sebelumnya! Pilih model yang benar dan representasi yang membantu untuk memeriksa kesesuaiannya.',
    ins: 'Pilih representasi dan operasi, lalu tulis hasil sederhananya.',
    hint: 'Revisi model',
  },
  {
    id: 'S09',
    tag: 'VALIDATE',
    speaker: 'Penjaga Gerbang',
    avatar: '🛡️',
    icon: '✅',
    title: 'Validasi hasil',
    say: 'Kamu telah memperoleh hasil ½. Sekarang periksa setiap aspek validasi: pilih pernyataan yang benar!',
    ins: 'Pilih semua pernyataan validasi yang benar.',
    hint: 'Centang yang benar',
  },
  {
    id: 'S10',
    tag: 'REFLECT',
    speaker: 'Sage Bijak',
    avatar: '🧙',
    icon: '✨',
    title: 'Refleksi misi 2',
    say: 'Sekarang, refleksikan pengalamanmu di Misi 2. Tuliskan jawaban singkat untuk tiga pertanyaan berikut!',
    ins: 'Tulis jawabanmu dengan kata-katamu sendiri.',
    hint: 'Ketik jawabanmu',
  },
] as const;

const GATE_ITEMS = [
  { id: 'S06', text: 'Memeriksa kewajaran hasil dalam konteks' },
  { id: 'S08', text: 'Merevisi model jika tidak sesuai' },
  { id: 'S09', text: 'Memastikan hasil, satuan, dan makna menjawab pertanyaan' },
] as const;

const parseNum = (val: string) => {
  const cleaned = val.trim().replace(',', '.');
  if (!cleaned) return Number.NaN;
  return Number.parseFloat(cleaned);
};

export function E04M02Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
  onNextMission,
}: E04M02MissionProps) {
  const { play } = useGameAudio();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [passed, setPassed] = useState<Set<string>>(() => new Set());
  const [mode, setMode] = useState<'check' | 'next'>('check');
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // S06
  const [s06Judge, setS06Judge] = useState('');
  const [s06Why, setS06Why] = useState('');

  // S07
  const [s07Part, setS07Part] = useState('');
  const [s07Why, setS07Why] = useState('');

  // S08
  const [s08Rep, setS08Rep] = useState('');
  const [s08Op, setS08Op] = useState('');
  const [s08N, setS08N] = useState('');
  const [s08D, setS08D] = useState('');

  // S09
  const [s09Sel, setS09Sel] = useState<Set<string>>(() => new Set());

  // S10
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
          `Ruang Validasi Model selesai dengan skor ${score}/100. Siswa memeriksa kewajaran hasil, menilai struktur model, merevisi menjadi ¾ × ⅔ = ½, dan memvalidasi hasilnya terhadap konteks.`,
          [
            'Memeriksa kewajaran hasil pecahan terhadap konteks',
            'Menganalisis ketidaksesuaian operasi dan merevisi model',
            'Memvalidasi hasil, satuan, dan makna jawaban',
          ],
        );
      }
      return;
    }

    setTries((prev) => prev + 1);

    if (scene.id === 'S06') {
      if (!s06Judge) {
        recordFail('Nilai dulu apakah hasilnya masuk akal.', []);
        return;
      }
      if (s06Judge === 'y') {
        recordFail(
          'Ragu? Bandingkan 15/16 dengan ¾ (=12/16). Apakah sebagian dari ¾ bisa lebih besar dari ¾?',
          ['Ya, masuk akal', s06Why || '-'],
        );
        return;
      }
      if (s06Why !== 'a') {
        recordFail(
          'Penilaianmu tepat, tetapi alasannya perlu membandingkan hasil dengan ¾.',
          ['Tidak masuk akal', s06Why || '-'],
        );
        return;
      }
      passScene('Tepat! Hasil 15/16 lebih besar dari ¾. Kita perlu memeriksa kembali modelnya.');
      return;
    }

    if (scene.id === 'S07') {
      if (!s07Part) {
        recordFail('Pilih bagian yang tidak sesuai dulu, ya.', []);
        return;
      }
      if (s07Part === 'd') {
        recordFail(
          'Hampir semua pecahan sudah sesuai konteks. Periksa lagi operasi yang dipakai.',
          ['Semua sesuai'],
        );
        return;
      }
      if (s07Part !== 'a') {
        recordFail(
          'Pecahan ⅔ dan ¾ sudah sesuai dengan konteks. Lihat operasi yang menghubungkan keduanya.',
          [s07Part],
        );
        return;
      }
      if (s07Why === 'a') {
        passScene(
          'Bagus! Karena yang diminta "⅔ dari ¾", model yang tepat adalah perkalian (×).',
        );
      } else {
        recordFail(
          'Bagian yang kamu pilih benar. Alasannya: kata "dari" pada pecahan berarti dikali.',
          ['Operasi (÷)', s07Why || '-'],
        );
      }
      return;
    }

    if (scene.id === 'S08') {
      const n = parseNum(s08N);
      const d = parseNum(s08D);
      const fields = [
        { label: 'Representasi', value: s08Rep || '-' },
        { label: 'Operasi', value: s08Op || '-' },
        { label: 'Hasil', value: `${s08N || '?'}/${s08D || '?'}` },
      ];
      if (!s08Rep) {
        recordFail('Pilih representasi untuk membantumu memeriksa dulu, ya.', [], fields);
        return;
      }
      if (s08Op !== 'c') {
        recordFail(
          'Model revisimu harus sesuai konteks "⅔ dari ¾". Operasi apa yang cocok?',
          [s08Op || '-'],
          fields,
        );
        return;
      }
      if (n === 1 && d === 2) {
        passScene(
          'Hebat! Modelmu sudah benar: ¾ × ⅔ = ½. Model area membantu menunjukkan ⅔ bagian dari ¾ lahan.',
        );
      } else {
        recordFail('Kalikan ¾ × ⅔ = 6/12, lalu sederhanakan hasilnya.', [], fields);
      }
      return;
    }

    if (scene.id === 'S09') {
      const selected = [...s09Sel].sort().join('|');
      if (selected === 'a|b|c|d') {
        passScene(
          'Sangat baik! Hasil ½ masuk akal karena lebih kecil dari ¾, dan satuannya sesuai menjawab pertanyaan.',
        );
      } else if (selected.includes('e')) {
        recordFail(
          'Mengambil sebagian dari ¾ justru menghasilkan nilai yang lebih kecil dari ¾.',
          [...s09Sel],
        );
      } else {
        recordFail(
          'Masih ada aspek validasi yang belum kamu pilih: hitungan, kewajaran, satuan/tujuan, dan jawaban.',
          [...s09Sel],
        );
      }
      return;
    }

    if (scene.id === 'S10') {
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
      if (/konteks|masuk akal|model|satuan|tujuan|wajar/i.test(texts.join(' '))) {
        passScene(
          'Refleksi yang sangat baik! Kamu paham bahwa hasil perlu diperiksa terhadap konteks dan model perlu direvisi jika tidak sesuai.',
        );
      } else {
        recordFail(
          'Coba gunakan kata kunci seperti "konteks", "masuk akal", "model", atau "satuan" dalam jawabanmu.',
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
    setS06Judge('');
    setS06Why('');
    setS07Part('');
    setS07Why('');
    setS08Rep('');
    setS08Op('');
    setS08N('');
    setS08D('');
    setS09Sel(new Set());
    setR1('');
    setR2('');
    setR3('');
  };

  const renderStage = () => {
    if (finished) {
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-sky-50 p-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-100 text-3xl shadow-xs">
            🧪
          </div>
          <h3 className="font-display text-2xl font-extrabold text-slate-900">Misi 2 Selesai!</h3>
          <p className="max-w-lg text-sm leading-relaxed text-slate-700">
            Kamu memeriksa kewajaran hasil, menilai kesesuaian model, merevisinya, dan memvalidasi
            jawabanmu terhadap konteks.
          </p>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-300 bg-white px-5 py-2.5 text-base font-extrabold text-amber-800 shadow-xs">
            <Sparkles className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <span>Skor: {score} / 100</span>
          </div>
        </div>
      );
    }

    if (scene.id === 'S06') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/75 p-4 text-sm text-slate-800">
            <p className="font-extrabold text-amber-950">Perhatikan model dan hasil berikut!</p>
            <p className="mt-1">
              Konteks: ambil <em>sebagian</em> dari ¾ lahan.
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 py-4 text-slate-900">
            <StackedFrac n={3} d={4} size="lg" />
            <span className="font-display text-2xl font-extrabold">×</span>
            <StackedFrac n={5} d={4} size="lg" />
            <span className="font-display text-2xl font-extrabold">=</span>
            <StackedFrac n={15} d={16} size="lg" />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[
              { k: 'y', label: '✔ Ya, masuk akal' },
              { k: 'n', label: '✘ Tidak masuk akal' },
            ].map((item) => {
              const selected = s06Judge === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS06Judge(item.k);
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
              { k: 'a', label: 'Hasilnya lebih besar dari ¾, padahal hanya mengambil sebagian dari ¾.' },
              { k: 'b', label: 'Karena 15/16 adalah pecahan.' },
              { k: 'c', label: 'Karena angkanya besar.' },
            ].map((item) => {
              const selected = s06Why === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS06Why(item.k);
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

    if (scene.id === 'S07') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/75 p-4 text-sm text-slate-800">
            <p>
              <strong>Konteks:</strong> Ambil ⅔ dari ¾ lahan.
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <strong>Model yang diberikan:</strong>
              <StackedFrac n={3} d={4} size="sm" />
              <span className="font-bold">÷</span>
              <StackedFrac n={2} d={3} size="sm" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { k: 'a', label: 'Operasi (÷)' },
              { k: 'b', label: 'Pecahan ⅔' },
              { k: 'c', label: 'Pecahan ¾' },
              { k: 'd', label: 'Semua sesuai' },
            ].map((item) => {
              const selected = s07Part === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS07Part(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[48px] rounded-2xl border-2 px-3 py-2.5 text-sm font-extrabold transition-all ${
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
              { k: 'a', label: 'Karena "⅔ dari ¾" berarti dikali.' },
              { k: 'b', label: 'Karena ⅔ lebih kecil dari ¾.' },
            ].map((item) => {
              const selected = s07Why === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS07Why(item.k);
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

    if (scene.id === 'S08') {
      const opSymbol = s08Op === 'a' ? '+' : s08Op === 'b' ? '−' : s08Op === 'c' ? '×' : s08Op === 'd' ? '÷' : '?';
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/75 p-4 text-sm text-slate-800">
            <p>
              <strong>Konteks:</strong> Ambil ⅔ dari ¾ lahan.{' '}
              <span className="text-rose-700 font-bold">Draft model: ¾ ÷ ⅔ ✘</span>
            </p>
          </div>

          <div>
            <p className="mb-2 text-xs font-extrabold tracking-wide text-slate-600 uppercase">
              Representasi bantu
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { k: 'a', label: 'Area' },
                { k: 'b', label: 'Batang' },
                { k: 'c', label: 'Garis bilangan' },
              ].map((item) => {
                const selected = s08Rep === item.k;
                return (
                  <button
                    key={item.k}
                    type="button"
                    disabled={mode === 'next'}
                    onClick={() => {
                      play('click');
                      setS08Rep(item.k);
                      setFeedback(null);
                    }}
                    className={`min-h-[46px] rounded-2xl border-2 px-3 py-2 text-xs font-extrabold transition-all sm:text-sm ${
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

          <div>
            <p className="mb-2 text-xs font-extrabold tracking-wide text-slate-600 uppercase">
              Operasi yang benar
            </p>
            <div className="grid grid-cols-4 gap-2">
              {[
                { k: 'a', label: '+' },
                { k: 'b', label: '−' },
                { k: 'c', label: '×' },
                { k: 'd', label: '÷' },
              ].map((item) => {
                const selected = s08Op === item.k;
                return (
                  <button
                    key={item.k}
                    type="button"
                    disabled={mode === 'next'}
                    onClick={() => {
                      play('click');
                      setS08Op(item.k);
                      setFeedback(null);
                    }}
                    className={`min-h-[48px] rounded-2xl border-2 text-lg font-extrabold transition-all ${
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

          <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/90 p-4">
            <StackedFrac n={3} d={4} size="lg" />
            <span className="font-display text-2xl font-extrabold text-amber-700">{opSymbol}</span>
            <StackedFrac n={2} d={3} size="lg" />
            <span className="font-display text-2xl font-extrabold text-slate-500">=</span>

            <div className="inline-flex flex-col items-center gap-1">
              <input
                type="text"
                inputMode="decimal"
                aria-label="Pembilang sederhana"
                placeholder="?"
                disabled={mode === 'next'}
                value={s08N}
                onChange={(e) => {
                  setS08N(e.target.value);
                  setFeedback(null);
                }}
                className="h-11 w-14 rounded-xl border-2 border-slate-300 bg-white text-center text-base font-extrabold text-slate-900 focus:border-amber-500 focus:outline-none"
              />
              <span className="h-0.5 w-14 bg-slate-800" />
              <input
                type="text"
                inputMode="decimal"
                aria-label="Penyebut sederhana"
                placeholder="?"
                disabled={mode === 'next'}
                value={s08D}
                onChange={(e) => {
                  setS08D(e.target.value);
                  setFeedback(null);
                }}
                className="h-11 w-14 rounded-xl border-2 border-slate-300 bg-white text-center text-base font-extrabold text-slate-900 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      );
    }

    if (scene.id === 'S09') {
      return (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/75 px-4 py-3 text-sm font-bold text-amber-950">
            <span>Validasi hasil:</span>
            <StackedFrac n={3} d={4} size="sm" />
            <span>×</span>
            <StackedFrac n={2} d={3} size="sm" />
            <span>=</span>
            <StackedFrac n={6} d={12} size="sm" />
            <span>=</span>
            <StackedFrac n={1} d={2} size="sm" />
          </div>

          <div className="flex flex-col gap-2">
            {[
              { k: 'a', label: 'Hasil perhitungan benar.' },
              { k: 'b', label: 'Nilai masuk akal: ½ lebih kecil dari ¾.' },
              { k: 'c', label: 'Satuan/tujuan sesuai: bagian dari seluruh lahan.' },
              { k: 'd', label: 'Hasil menjawab pertanyaan yang diajukan.' },
              { k: 'e', label: 'Hasil harus lebih besar dari ¾.' },
            ].map((item) => {
              const selected = s09Sel.has(item.k);
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setFeedback(null);
                    setS09Sel((prev) => {
                      const next = new Set(prev);
                      if (next.has(item.k)) next.delete(item.k);
                      else next.add(item.k);
                      return next;
                    });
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

    return (
      <div className="flex flex-col gap-3">
        <div className="rounded-2xl border border-amber-200 bg-amber-50/75 px-4 py-3 text-sm font-bold text-amber-950">
          Mari refleksikan proses validasimu!
        </div>

        <textarea
          rows={2}
          disabled={mode === 'next'}
          value={r1}
          onChange={(e) => {
            setR1(e.target.value);
            setFeedback(null);
          }}
          placeholder="1. Mengapa jawaban numerik yang benar belum tentu sesuai konteks?"
          className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none"
        />
        <textarea
          rows={2}
          disabled={mode === 'next'}
          value={r2}
          onChange={(e) => {
            setR2(e.target.value);
            setFeedback(null);
          }}
          placeholder="2. Apa yang perlu diperiksa setelah mendapatkan hasil?"
          className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none"
        />
        <textarea
          rows={2}
          disabled={mode === 'next'}
          value={r3}
          onChange={(e) => {
            setR3(e.target.value);
            setFeedback(null);
          }}
          placeholder="3. Apa manfaat merevisi model dari hasil?"
          className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none"
        />
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE 4 · MISI 2 · VALIDATE"
      missionTitle="The Chamber of Model Validation · Ruang Validasi Model"
      missionSubtitle="Memeriksa kesesuaian model, hasil, dan interpretasi dengan konteks, serta merevisi jika diperlukan."
      stageLabel={scene.tag}
      stageTip={scene.hint}
      stageFooter="Model tervalidasi saat seluruh aspek sesuai konteks · Gunakan sentuhan layar atau tetikus"
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1} dari ${SCENES.length} · Skor ${score}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      sceneIcon={scene.icon}
      kicker={scene.tag}
      title={finished ? 'Misi 2 Selesai!' : scene.title}
      description={finished ? 'Luar biasa! Modelmu sudah teruji.' : scene.ins}
      feedback={feedback}
      actionLabel={
        finished
          ? onNextMission
            ? 'Lanjut ke Misi 3: Akademi Model Universal'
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
            title="Didactical Gate – Model Validation"
            items={GATE_ITEMS}
            passedIds={passed}
          />
        </div>
      }
    />
  );
}
