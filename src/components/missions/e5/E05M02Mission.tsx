import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import { DidacticalGatePanel, NpcDialogCard, StackedFrac } from '../e3/FractionVisuals';

interface E05M02MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
  onNextMission?: () => void;
}

const SCENES = [
  {
    id: 'E5-S06',
    tag: 'JUDGE',
    speaker: 'Penjaga Penalaran',
    avatar: '⚖️',
    icon: '🔍',
    title: 'Apakah satu contoh cukup?',
    say: 'Perhatikan pernyataan berikut! Apakah satu contoh sudah cukup untuk menjelaskan bahwa pernyataan tersebut berlaku?',
    ins: 'Nilai kecukupan contoh, lalu pilih alasannya.',
    hint: 'Nilai & beri alasan',
  },
  {
    id: 'E5-S07',
    tag: 'BUILD',
    speaker: 'Penjaga Penalaran',
    avatar: '⚖️',
    icon: '🧱',
    title: 'Bangun buktinya',
    say: 'Susunlah alasanmu yang lengkap dengan melengkapi Claim — Evidence — Reason.',
    ins: 'Pilih satu klaim, satu bukti, dan satu alasan, serta jenis representasinya.',
    hint: 'Claim · Evidence · Reason',
  },
  {
    id: 'E5-S08',
    tag: 'COMPARE',
    speaker: 'Penjaga Penalaran',
    avatar: '⚖️',
    icon: '🏅',
    title: 'Pilih alasan terkuat',
    say: 'Di bawah ini ada tiga alasan untuk pernyataan yang sama. Manakah yang paling kuat? Jelaskan alasannya!',
    ins: 'Pilih satu alasan terkuat dan jelaskan pilihanmu.',
    hint: 'Pilih alasan terkuat',
  },
  {
    id: 'E5-S09',
    tag: 'DEFEND',
    speaker: 'Dewan Penalaran',
    avatar: '🏛️',
    icon: '🛡️',
    title: 'Pertahankan alasanmu',
    say: 'Sekarang, yakinkan Dewan Penalaran! Jelaskan mengapa alasanmu berlaku juga jika angkanya berbeda, misalnya a/b × ½.',
    ins: 'Lengkapi bentuk umum, lalu pilih semua alasan yang berlaku umum.',
    hint: 'Bentuk umum',
  },
  {
    id: 'E5-S10',
    tag: 'REFLECT',
    speaker: 'Sage Penalaran',
    avatar: '🧙',
    icon: '✨',
    title: 'Refleksi misi 2',
    say: 'Mari refleksikan pembelajaranmu di Misi 2!',
    ins: 'Tulis jawabanmu dengan kata-katamu sendiri.',
    hint: 'Ketik jawabanmu',
  },
] as const;

const GATE_ITEMS = [
  { id: 'E5-S07', text: 'Klaim, bukti, dan alasan disusun dengan jelas' },
  { id: 'E5-S08', text: 'Memilih alasan yang paling kuat dan relasional' },
  { id: 'E5-S09', text: 'Menjelaskan keberlakuan alasan untuk kasus serupa' },
] as const;

const parseNum = (val: string) => {
  const cleaned = val.trim().replace(',', '.');
  if (!cleaned) return Number.NaN;
  return Number.parseFloat(cleaned);
};

export function E05M02Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
  onNextMission,
}: E05M02MissionProps) {
  const { play } = useGameAudio();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [passed, setPassed] = useState<Set<string>>(() => new Set());
  const [mode, setMode] = useState<'check' | 'next'>('check');
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // S06
  const [s06D, setS06D] = useState('');
  const [s06W, setS06W] = useState('');

  // S07
  const [s07C, setS07C] = useState('');
  const [s07E, setS07E] = useState('');
  const [s07R, setS07R] = useState('');
  const [s07M, setS07M] = useState('');

  // S08
  const [s08J, setS08J] = useState('');
  const [s08W, setS08W] = useState('');

  // S09
  const [s09K, setS09K] = useState('');
  const [s09G, setS09G] = useState<Set<string>>(() => new Set());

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
          `Aula Bukti Matematis selesai dengan skor ${score}/100. Siswa membedakan contoh dan bukti, menyusun Klaim–Bukti–Alasan, memilih alasan relasional terkuat, dan merumuskan bentuk umum a/b × ½ = a/(2 × b).`,
          [
            'Membedakan satu contoh dengan bukti yang berlaku umum',
            'Menyusun struktur Klaim–Bukti–Alasan yang terhubung',
            'Memilih alasan relasional dan mempertahankan bentuk umum a/b × ½',
          ],
        );
      }
      return;
    }

    setTries((prev) => prev + 1);

    if (scene.id === 'E5-S06') {
      if (!s06D || !s06W) {
        recordFail('Pilih penilaian dan alasannya dulu, ya.', [s06D || '-', s06W || '-']);
        return;
      }
      if (s06D !== 'a') {
        recordFail(
          'Coba pikirkan: bagaimana jika angkanya berbeda? Apakah pernyataan itu masih pasti berlaku?',
          [s06D, s06W],
        );
        return;
      }
      if (s06W !== 'a') {
        recordFail(
          'Penilaianmu tepat, tetapi alasannya perlu tentang apakah satu contoh berlaku untuk semua kasus.',
          [s06D, s06W],
        );
        return;
      }
      passScene(
        'Tepat! Satu contoh membantu melihat pola, tetapi belum cukup sebagai bukti untuk semua kasus.',
      );
      return;
    }

    if (scene.id === 'E5-S07') {
      if (!s07C || !s07E || !s07R || !s07M) {
        recordFail('Lengkapi klaim, bukti, alasan, dan representasinya dulu, ya.', [
          s07C || '-',
          s07E || '-',
          s07R || '-',
          s07M || '-',
        ]);
        return;
      }
      if (s07C !== 'a') {
        recordFail(
          'Klaim: bandingkan ¾ × ½ = 3/8 dengan ¾ = 6/8. Mana yang lebih kecil?',
          [s07C],
        );
        return;
      }
      if (s07E !== 'a') {
        recordFail(
          'Klaimnya benar, tetapi bukti harus berupa model atau perhitungan, bukan perasaan.',
          [s07E],
        );
        return;
      }
      if (s07R !== 'a') {
        recordFail(
          'Alasan harus menghubungkan bukti dengan klaim: mengapa hasilnya lebih kecil?',
          [s07R],
        );
        return;
      }
      passScene('Hebat! Klaim, bukti, dan alasanmu saling terhubung dengan jelas.');
      return;
    }

    if (scene.id === 'E5-S08') {
      if (!s08J || !s08W) {
        recordFail('Pilih alasan dan penjelasannya dulu, ya.', [s08J || '-', s08W || '-']);
        return;
      }
      if (s08J === 'a') {
        recordFail(
          'Rumus menjelaskan cara menghitung, belum menjelaskan mengapa hasilnya lebih kecil.',
          [s08J],
        );
        return;
      }
      if (s08J === 'b') {
        recordFail(
          'Hitungan itu benar, tetapi masih prosedural. Cari alasan yang menjelaskan maknanya.',
          [s08J],
        );
        return;
      }
      if (s08W !== 'a') {
        recordFail(
          'Pilihanmu benar, tetapi alasan memilihnya perlu tentang "mengapa", bukan panjang atau banyaknya angka.',
          [s08J, s08W],
        );
        return;
      }
      passScene(
        'Tepat! Alasan C kuat karena menjelaskan makna perkaliannya, bukan hanya prosedur.',
      );
      return;
    }

    if (scene.id === 'E5-S09') {
      const kVal = parseNum(s09K);
      const gJoined = [...s09G].sort().join('|');
      const fields = [{ label: 'Pengali penyebut', value: s09K || '-' }];
      if (kVal !== 2) {
        recordFail('a/b × 1/2 = a/(… × b): penyebut dikali berapa?', [...s09G], fields);
        return;
      }
      if (gJoined.includes('c')) {
        recordFail(
          'Alasanmu tidak hanya berlaku untuk ¾ × ½. Coba angka lain, misalnya ⅖ × ½.',
          [...s09G],
          fields,
        );
        return;
      }
      if (gJoined.includes('d')) {
        recordFail(
          'Hati-hati: ini berlaku untuk bilangan positif yang dikali pecahan antara 0 dan 1, bukan untuk semua bilangan.',
          [...s09G],
          fields,
        );
        return;
      }
      if (gJoined === 'a|b') {
        passScene(
          'Bagus! Alasanmu berlaku umum: a/b × ½ = a/2b, dan penyebut yang lebih besar membuat nilainya lebih kecil.',
        );
      } else {
        recordFail(
          'Masih ada alasan umum lain yang benar. Pilih semua yang berlaku.',
          [...s09G],
          fields,
        );
      }
      return;
    }

    if (scene.id === 'E5-S10') {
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
      if (/bukti|contoh|alasan|semua|umum|mengapa|kasus/i.test(texts.join(' '))) {
        passScene(
          'Refleksi yang sangat baik! Contoh membantu melihat pola, tetapi bukti dan alasan yang kuat menjelaskan mengapa sesuatu berlaku untuk semua kasus.',
        );
      } else {
        recordFail(
          'Coba gunakan kata seperti "bukti", "contoh", "alasan", atau "semua kasus" dalam jawabanmu.',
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
    setS06D('');
    setS06W('');
    setS07C('');
    setS07E('');
    setS07R('');
    setS07M('');
    setS08J('');
    setS08W('');
    setS09K('');
    setS09G(new Set());
    setR1('');
    setR2('');
    setR3('');
  };

  const renderStage = () => {
    if (finished) {
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-amber-50 p-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-3xl shadow-xs">
            ⚖️
          </div>
          <h3 className="font-display text-2xl font-extrabold text-slate-900">Misi 2 Selesai!</h3>
          <p className="max-w-lg text-sm leading-relaxed text-slate-700">
            Kamu membedakan contoh dan bukti, menyusun klaim–bukti–alasan, memilih alasan terkuat,
            dan mempertahankannya untuk kasus umum.
          </p>
          <p className="text-sm font-extrabold text-orange-800">🏅 Evidence Seal diperoleh!</p>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-orange-300 bg-white px-5 py-2.5 text-base font-extrabold text-orange-800 shadow-xs">
            <Sparkles className="h-4 w-4 text-orange-600" aria-hidden="true" />
            <span>Skor: {score} / 100</span>
          </div>
        </div>
      );
    }

    if (scene.id === 'E5-S06') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-orange-200 bg-orange-50/75 p-4 text-sm text-slate-800">
            <p>
              <strong>Pernyataan:</strong> “Hasil perkalian ¾ × ½ lebih kecil daripada ¾.”
            </p>
            <p className="mt-1">
              <strong>Contoh:</strong> ¾ × ½ = 3/8
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              { k: 'a', label: 'Tidak cukup' },
              { k: 'b', label: 'Cukup' },
              { k: 'c', label: 'Ragu-ragu' },
            ].map((item) => {
              const selected = s06D === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS06D(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold transition-all ${
                    selected
                      ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300'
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
              {
                k: 'a',
                label:
                  'Karena dengan angka lain pernyataan itu bisa saja tidak berlaku, jadi perlu alasan yang lebih umum.',
              },
              { k: 'b', label: 'Karena contohnya benar dan masuk akal.' },
            ].map((item) => {
              const selected = s06W === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS06W(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
                    selected
                      ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300'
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

    if (scene.id === 'E5-S07') {
      return (
        <div className="flex flex-col gap-3.5">
          <div>
            <p className="mb-1.5 text-xs font-extrabold tracking-wide text-slate-700 uppercase">
              Claim (klaim)
            </p>
            <div className="flex flex-col gap-2">
              {[
                { k: 'a', label: 'Hasil ¾ × ½ lebih kecil dari ¾.' },
                { k: 'b', label: 'Hasil ¾ × ½ lebih besar dari ¾.' },
              ].map((item) => (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS07C(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[46px] rounded-2xl border-2 px-4 py-2 text-left text-sm font-bold transition-all ${
                    s07C === item.k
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
            <p className="mb-1.5 text-xs font-extrabold tracking-wide text-slate-700 uppercase">
              Evidence (bukti)
            </p>
            <div className="flex flex-col gap-2">
              {[
                { k: 'a', label: 'Model area: ½ dari ¾ adalah 3/8, dan 3/8 < 6/8 (= ¾).' },
                { k: 'b', label: 'Saya merasa hasilnya lebih kecil.' },
              ].map((item) => (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS07E(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[46px] rounded-2xl border-2 px-4 py-2 text-left text-sm font-bold transition-all ${
                    s07E === item.k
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
            <p className="mb-1.5 text-xs font-extrabold tracking-wide text-slate-700 uppercase">
              Reason (alasan)
            </p>
            <div className="flex flex-col gap-2">
              {[
                {
                  k: 'a',
                  label:
                    'Karena ½ berarti mengambil setengah dari ¾, jadi hasilnya pasti lebih kecil dari ¾.',
                },
                { k: 'b', label: 'Karena angkanya lebih kecil.' },
              ].map((item) => (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS07R(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[46px] rounded-2xl border-2 px-4 py-2 text-left text-sm font-bold transition-all ${
                    s07R === item.k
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
            <p className="mb-1.5 text-xs font-extrabold tracking-wide text-slate-700 uppercase">
              Representasi bukti
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { k: 'a', label: 'Model area' },
                { k: 'b', label: 'Garis bilangan' },
                { k: 'c', label: 'Simbol' },
              ].map((item) => (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS07M(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[46px] rounded-2xl border-2 px-3 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                    s07M === item.k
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

    if (scene.id === 'E5-S08') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-orange-200 bg-orange-50/75 px-4 py-3 text-sm font-bold text-orange-950">
            Tiga alasan untuk pernyataan yang sama:
          </div>

          <div className="flex flex-col gap-2">
            {[
              {
                k: 'a',
                label: 'A. Karena rumusnya begitu: pembilang dikali pembilang, penyebut dikali penyebut.',
              },
              {
                k: 'b',
                label: 'B. Karena 3 × 1 = 3 dan 4 × 2 = 8, jadi hasilnya 3/8.',
              },
              {
                k: 'c',
                label:
                  'C. Karena ½ berarti mengambil setengah dari ¾, sehingga hasilnya lebih kecil, yaitu 3/8.',
              },
            ].map((item) => (
              <button
                key={item.k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS08J(item.k);
                  setFeedback(null);
                }}
                className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
                  s08J === item.k
                    ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">Alasan memilih</p>
            {[
              {
                k: 'a',
                label: 'Karena menjelaskan mengapa hasilnya lebih kecil, bukan hanya cara menghitung.',
              },
              { k: 'b', label: 'Karena paling pendek.' },
              { k: 'c', label: 'Karena memuat angka paling banyak.' },
            ].map((item) => (
              <button
                key={item.k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS08W(item.k);
                  setFeedback(null);
                }}
                className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
                  s08W === item.k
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

    if (scene.id === 'E5-S09') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-orange-200 bg-orange-50/75 px-4 py-3 text-sm font-bold text-orange-950">
            Yakinkan Dewan Penalaran!
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/90 p-4">
            <StackedFrac n="a" d="b" size="lg" />
            <span className="font-display text-2xl font-extrabold">×</span>
            <StackedFrac n={1} d={2} size="lg" />
            <span className="font-display text-2xl font-extrabold text-slate-500">=</span>

            <div className="inline-flex flex-col items-center gap-1">
              <span className="font-display text-xl font-extrabold text-slate-900">a</span>
              <span className="h-0.5 w-24 bg-slate-800" />
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  inputMode="decimal"
                  aria-label="Pengali penyebut"
                  placeholder="?"
                  disabled={mode === 'next'}
                  value={s09K}
                  onChange={(e) => {
                    setS09K(e.target.value);
                    setFeedback(null);
                  }}
                  className="h-10 w-12 rounded-xl border-2 border-slate-300 bg-white text-center text-base font-extrabold text-slate-900 focus:border-orange-500 focus:outline-none"
                />
                <span className="font-display text-lg font-extrabold text-slate-900">× b</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {[
              { k: 'a', label: 'Mengambil setengah dari bagian apa pun menghasilkan bagian yang lebih kecil.' },
              { k: 'b', label: 'Penyebut menjadi dua kali lebih besar, sehingga nilainya lebih kecil.' },
              { k: 'c', label: 'Hanya berlaku untuk ¾ × ½.' },
              { k: 'd', label: 'Berlaku untuk semua bilangan tanpa syarat.' },
            ].map((item) => {
              const selected = s09G.has(item.k);
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setFeedback(null);
                    setS09G((prev) => {
                      const next = new Set(prev);
                      if (next.has(item.k)) next.delete(item.k);
                      else next.add(item.k);
                      return next;
                    });
                  }}
                  className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
                    selected
                      ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300'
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
        <div className="rounded-2xl border border-orange-200 bg-orange-50/75 px-4 py-3 text-sm font-bold text-orange-950">
          Mari refleksikan pembelajaranmu!
        </div>

        <textarea
          rows={2}
          disabled={mode === 'next'}
          value={r1}
          onChange={(e) => {
            setR1(e.target.value);
            setFeedback(null);
          }}
          placeholder="1. Apa yang membuat suatu alasan matematika dikatakan kuat?"
          className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none"
        />
        <textarea
          rows={2}
          disabled={mode === 'next'}
          value={r2}
          onChange={(e) => {
            setR2(e.target.value);
            setFeedback(null);
          }}
          placeholder="2. Apa perbedaan antara contoh dan bukti?"
          className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none"
        />
        <textarea
          rows={2}
          disabled={mode === 'next'}
          value={r3}
          onChange={(e) => {
            setR3(e.target.value);
            setFeedback(null);
          }}
          placeholder="3. Bagaimana kamu menjelaskan alasanmu agar lebih jelas?"
          className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none"
        />
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE 5 · MISI 2 · JUSTIFY"
      missionTitle="The Hall of Mathematical Evidence · Aula Bukti Matematis"
      missionSubtitle="Memberikan justifikasi matematis, membedakan contoh dan bukti, serta mengevaluasi kekuatan suatu alasan."
      stageLabel={scene.tag}
      stageTip={scene.hint}
      stageFooter="Gunakan sentuhan layar atau tetikus · Klaim perlu didukung bukti dan alasan"
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1} dari ${SCENES.length} · Skor ${score}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      sceneIcon={scene.icon}
      kicker={scene.tag}
      title={finished ? 'Misi 2 Selesai!' : scene.title}
      description={finished ? 'Luar biasa! Dewan menerima alasanmu.' : scene.ins}
      feedback={feedback}
      actionLabel={
        finished
          ? onNextMission
            ? 'Lanjut ke Misi 3: Galeri Strategi'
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
            title="Didactical Gate – Justification Gate"
            items={GATE_ITEMS}
            passedIds={passed}
          />
        </div>
      }
    />
  );
}
