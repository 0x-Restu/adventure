import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import { DidacticalGatePanel, NpcDialogCard, StackedFrac } from '../e3/FractionVisuals';

interface E05M01MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
  onNextMission?: () => void;
}

const SCENES = [
  {
    id: 'E5-S01',
    tag: 'OBSERVE',
    speaker: 'Penjaga Dugaan',
    avatar: '🔭',
    icon: '🔍',
    title: 'Amati polanya',
    say: 'Perhatikan beberapa hasil perkalian pecahan berikut! Pola apa yang kamu temukan?',
    ins: 'Amati tabel, pilih pola, lalu tulis kesimpulan awalmu.',
    hint: 'Amati tabel',
  },
  {
    id: 'E5-S02',
    tag: 'CONJECTURE',
    speaker: 'Penjaga Dugaan',
    avatar: '🔭',
    icon: '💭',
    title: 'Susun dugaan',
    say: 'Tuliskan dugaan (conjecture) berdasarkan pola yang kamu temukan. Gunakan kata bantu bila perlu!',
    ins: 'Pilih kalimat dugaan, lalu tulis dengan kata-katamu.',
    hint: 'Pilih & tulis dugaan',
  },
  {
    id: 'E5-S03',
    tag: 'TEST',
    speaker: 'Penjaga Dugaan',
    avatar: '🔭',
    icon: '🧪',
    title: 'Uji dugaanmu',
    say: 'Ujilah dugaanmu! Pilih beberapa kasus yang akan kamu gunakan.',
    ins: 'Pilih minimal dua kasus, termasuk satu yang menantang dugaanmu.',
    hint: 'Pilih kasus uji',
  },
  {
    id: 'E5-S04',
    tag: 'REVISE',
    speaker: 'Penjaga Dugaan',
    avatar: '🔭',
    icon: '🛠️',
    title: 'Revisi dugaan',
    say: 'Apakah dugaanmu masih berlaku untuk semua kasus? Jika tidak, perbaiki dugaanmu!',
    ins: 'Pilih dugaan revisi dan alasannya.',
    hint: 'Revisi dugaan',
  },
  {
    id: 'E5-S05',
    tag: 'REFLECT',
    speaker: 'Sage Penalaran',
    avatar: '🧙',
    icon: '✨',
    title: 'Refleksi misi 1',
    say: 'Mari refleksikan penyelidikanmu di Misi 1!',
    ins: 'Tulis jawabanmu dengan kata-katamu sendiri.',
    hint: 'Ketik jawabanmu',
  },
] as const;

const GATE_ITEMS = [
  { id: 'E5-S01', text: 'Mengamati dan menemukan pola' },
  { id: 'E5-S02', text: 'Menyusun dugaan matematika' },
  { id: 'E5-S04', text: 'Menguji dan merevisi dugaan berdasarkan bukti' },
] as const;

const CONJECTURES: Record<'a' | 'b' | 'c', string> = {
  a: 'Perkalian membuat bilangan menjadi lebih kecil.',
  b: 'Jika bilangan positif dikalikan pecahan antara 0 dan 1, hasilnya lebih kecil dari bilangan itu.',
  c: 'Perkalian membuat bilangan menjadi lebih besar.',
};

const TEST_CASES: ReadonlyArray<{ k: string; label: string; detail: string }> = [
  { k: 'a', label: '4 × ½', detail: '4 × ½ = 2 (lebih kecil dari 4)' },
  { k: 'b', label: '⅔ × ¾', detail: '⅔ × ¾ = ½ (lebih kecil dari kedua faktor)' },
  { k: 'c', label: '0,8 × 0,5', detail: '0,8 × 0,5 = 0,4 (lebih kecil dari 0,8)' },
  { k: 'd', label: '2 × ⅔', detail: '2 × ⅔ = 4/3 (lebih kecil dari 2)' },
  { k: 'e', label: '3 × 2', detail: '3 × 2 = 6 (lebih besar dari 3!)' },
];

export function E05M01Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
  onNextMission,
}: E05M01MissionProps) {
  const { play } = useGameAudio();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [passed, setPassed] = useState<Set<string>>(() => new Set());
  const [mode, setMode] = useState<'check' | 'next'>('check');
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // S01
  const [s01Q, setS01Q] = useState('');
  const [s01Text, setS01Text] = useState('');

  // S02
  const [s02J, setS02J] = useState('');
  const [s02Text, setS02Text] = useState('');
  const [initialConj, setInitialConj] = useState('');

  // S03
  const [s03Sel, setS03Sel] = useState<Set<string>>(() => new Set());

  // S04
  const [s04Rev, setS04Rev] = useState('');
  const [s04Why, setS04Why] = useState('');
  const [revisedConj, setRevisedConj] = useState('');

  // S05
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
          `Ruang Dugaan selesai dengan skor ${score}/100. Siswa mengamati pola perkalian pecahan, menyusun dugaan, menguji kasus (termasuk 3 × 2 = 6), dan merevisi dugaan dengan syarat pecahan antara 0 dan 1.`,
          [
            'Mengamati dan menyimpulkan pola perkalian pecahan kurang dari 1',
            'Menyusun dan menguji dugaan dengan kasus yang menantang',
            'Merevisi dugaan agar menyebut syarat bilangan pengali antara 0 dan 1',
          ],
        );
      }
      return;
    }

    setTries((prev) => prev + 1);

    if (scene.id === 'E5-S01') {
      if (!s01Q) {
        recordFail('Pilih satu pola dulu, ya.', []);
        return;
      }
      if (s01Q !== 'a') {
        recordFail(
          'Apa yang sama dari ketiga contoh? Bandingkan hasil dengan tiap faktor di setiap baris.',
          [s01Q.toUpperCase()],
        );
        return;
      }
      if (s01Text.trim().length < 8) {
        recordFail('Tuliskan pola dengan kata-katamu sendiri, ya.', [s01Q.toUpperCase()], [
          { label: 'Pola yang dilihat', value: s01Text.trim() || '(kosong)' },
        ]);
        return;
      }
      passScene(
        'Bagus! Pola yang kamu temukan: hasil perkalian dua pecahan antara 0 dan 1 lebih kecil dari kedua faktornya.',
      );
      return;
    }

    if (scene.id === 'E5-S02') {
      if (!s02J) {
        recordFail('Pilih satu kalimat dugaan dulu, ya.', []);
        return;
      }
      if (s02J === 'c') {
        recordFail(
          'Bandingkan lagi hasil dan faktor pada tabel. Apakah hasilnya membesar?',
          [s02J.toUpperCase()],
        );
        return;
      }
      if (s02Text.trim().length < 8) {
        recordFail(
          'Coba tuliskan dugaanmu dengan menyebutkan kondisinya, misalnya "pecahan antara 0 dan 1".',
          [s02J.toUpperCase()],
          [{ label: 'Dugaan', value: s02Text.trim() || '(kosong)' }],
        );
        return;
      }
      const chosen = CONJECTURES[s02J as 'a' | 'b'];
      setInitialConj(chosen);
      passScene(
        s02J === 'a'
          ? 'Dugaan awal tersusun! Dugaan ini masih bersifat umum, jadi kita perlu mengujinya.'
          : 'Dugaan yang tepat dan menyebut kondisi! Sekarang kita uji dengan beberapa kasus.',
      );
      return;
    }

    if (scene.id === 'E5-S03') {
      const selectedKeys = TEST_CASES.filter((c) => s03Sel.has(c.k)).map((c) => c.k);
      if (selectedKeys.length < 2) {
        recordFail('Pilih minimal dua kasus untuk menguji dugaanmu.', selectedKeys);
        return;
      }
      if (!s03Sel.has('e')) {
        recordFail(
          'Pilih juga satu kasus yang mungkin tidak sesuai dengan dugaanmu, misalnya dengan bilangan lebih dari 1.',
          selectedKeys,
        );
        return;
      }
      const details = TEST_CASES.filter((c) => s03Sel.has(c.k))
        .map((c) => c.detail)
        .join('; ');
      passScene(`Hasil ujimu: ${details}. Dugaan awal tidak berlaku pada semua kasus.`);
      return;
    }

    if (scene.id === 'E5-S04') {
      if (!s04Rev || !s04Why) {
        recordFail('Pilih dugaan revisi dan alasannya dulu, ya.', [s04Rev || '-', s04Why || '-']);
        return;
      }
      if (s04Rev === 'a') {
        recordFail(
          'Dugaan yang sama belum menjawab kasus yang tidak sesuai tadi. Tambahkan syarat yang jelas.',
          [s04Rev.toUpperCase()],
        );
        return;
      }
      if (s04Rev !== 'b') {
        recordFail(
          'Cek lagi dengan 3 × 2 dan 4 × ½: faktor mana yang membuat hasil mengecil?',
          [s04Rev.toUpperCase()],
        );
        return;
      }
      if (s04Why !== 'a') {
        recordFail(
          'Dugaan boleh dan perlu direvisi bila ada bukti yang tidak sesuai.',
          [s04Rev.toUpperCase(), s04Why.toUpperCase()],
        );
        return;
      }
      setRevisedConj(CONJECTURES.b);
      passScene(
        'Tepat! Dugaan revisimu menyebut syarat (pecahan antara 0 dan 1) sehingga berlaku pada kasus yang diuji.',
      );
      return;
    }

    if (scene.id === 'E5-S05') {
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
      if (/pola|dugaan|uji|kasus|contoh|bukti|revisi/i.test(texts.join(' '))) {
        passScene(
          'Refleksi yang sangat baik! Dugaan lahir dari pola, diuji dengan kasus, dan direvisi bila ada bukti yang tidak sesuai.',
        );
      } else {
        recordFail(
          'Coba gunakan kata seperti "pola", "dugaan", "kasus", atau "bukti" dalam jawabanmu.',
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
    setS01Q('');
    setS01Text('');
    setS02J('');
    setS02Text('');
    setInitialConj('');
    setS03Sel(new Set());
    setS04Rev('');
    setS04Why('');
    setRevisedConj('');
    setR1('');
    setR2('');
    setR3('');
  };

  const renderStage = () => {
    if (finished) {
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-amber-50 p-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-3xl shadow-xs">
            🔭
          </div>
          <h3 className="font-display text-2xl font-extrabold text-slate-900">Misi 1 Selesai!</h3>
          <p className="max-w-lg text-sm leading-relaxed text-slate-700">
            Kamu mengamati pola, menyusun dugaan, mengujinya dengan beberapa kasus, dan merevisinya
            berdasarkan bukti.
          </p>
          <p className="text-sm font-extrabold text-orange-800">
            💎 Conjecture Crystal diperoleh!
          </p>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-orange-300 bg-white px-5 py-2.5 text-base font-extrabold text-orange-800 shadow-xs">
            <Sparkles className="h-4 w-4 text-orange-600" aria-hidden="true" />
            <span>Skor: {score} / 100</span>
          </div>
          {revisedConj && (
            <p className="max-w-lg rounded-2xl border border-slate-200 bg-white/90 px-4 py-2.5 text-xs font-semibold text-slate-700">
              <strong>Dugaan revisimu:</strong> {revisedConj}
            </p>
          )}
        </div>
      );
    }

    if (scene.id === 'E5-S01') {
      const rows = [
        [[1, 2], [1, 4], [1, 8]],
        [[2, 3], [1, 2], [1, 3]],
        [[3, 4], [1, 8], [3, 32]],
      ];
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-orange-200 bg-orange-50/75 px-4 py-3 text-sm font-bold text-orange-950">
            Perhatikan hasil perkalian pecahan berikut!
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full border-collapse text-center text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-extrabold tracking-wide text-slate-600 uppercase">
                  <th className="px-3 py-2.5">Faktor 1</th>
                  <th className="px-3 py-2.5">Faktor 2</th>
                  <th className="px-3 py-2.5">Hasil</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rIdx) => (
                  <tr key={rIdx} className="border-b border-slate-100 last:border-b-0">
                    {row.map(([n, d], cIdx) => (
                      <td key={cIdx} className="px-3 py-2.5 text-slate-900">
                        <StackedFrac n={n} d={d} size="md" />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-2">
            {[
              { k: 'a', label: 'A. Hasilnya lebih kecil daripada kedua faktornya.' },
              { k: 'b', label: 'B. Hasilnya lebih besar daripada kedua faktornya.' },
              { k: 'c', label: 'C. Hasilnya sama dengan salah satu faktornya.' },
            ].map((item) => {
              const selected = s01Q === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS01Q(item.k);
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

          <textarea
            rows={2}
            disabled={mode === 'next'}
            value={s01Text}
            onChange={(e) => {
              setS01Text(e.target.value);
              setFeedback(null);
            }}
            placeholder="Pola yang kulihat: …"
            className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none"
          />
        </div>
      );
    }

    if (scene.id === 'E5-S02') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-orange-200 bg-orange-50/75 px-4 py-3 text-sm font-bold text-orange-950">
            Saya menduga bahwa …
          </div>

          <div className="flex flex-col gap-2">
            {(['a', 'b', 'c'] as const).map((k) => {
              const selected = s02J === k;
              return (
                <button
                  key={k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS02J(k);
                    setFeedback(null);
                  }}
                  className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
                    selected
                      ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300'
                  }`}
                >
                  {k.toUpperCase()}. {CONJECTURES[k]}
                </button>
              );
            })}
          </div>

          <textarea
            rows={3}
            disabled={mode === 'next'}
            value={s02Text}
            onChange={(e) => {
              setS02Text(e.target.value);
              setFeedback(null);
            }}
            placeholder="Dalam kata-kataku, dugaanku adalah …"
            className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none"
          />
        </div>
      );
    }

    if (scene.id === 'E5-S03') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-orange-200 bg-orange-50/75 px-4 py-3 text-sm font-bold text-orange-950">
            Ujilah dugaanmu dengan beberapa kasus!
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {TEST_CASES.map((item) => {
              const selected = s03Sel.has(item.k);
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setFeedback(null);
                    setS03Sel((prev) => {
                      const next = new Set(prev);
                      if (next.has(item.k)) next.delete(item.k);
                      else next.add(item.k);
                      return next;
                    });
                  }}
                  className={`min-h-[54px] rounded-2xl border-2 px-4 py-3 text-center text-base font-extrabold transition-all ${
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

    if (scene.id === 'E5-S04') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-orange-200 bg-orange-50/75 p-4 text-sm text-slate-800">
            <strong>Dugaan awal:</strong> {initialConj || CONJECTURES.a}
          </div>

          <div className="flex flex-col gap-2">
            {[
              { k: 'a', label: `A. ${CONJECTURES.a}` },
              { k: 'b', label: `B. ${CONJECTURES.b}` },
              {
                k: 'c',
                label: 'C. Perkalian dengan bilangan lebih besar dari 1 membuat hasil lebih kecil.',
              },
            ].map((item) => {
              const selected = s04Rev === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS04Rev(item.k);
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

          <div className="flex flex-col gap-2">
            <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">Alasan</p>
            {[
              {
                k: 'a',
                label:
                  'Karena ada kasus (mis. 3 × 2 = 6) yang tidak sesuai dugaan awal, jadi syaratnya harus jelas.',
              },
              { k: 'b', label: 'Karena dugaan sebaiknya tidak pernah diubah.' },
            ].map((item) => {
              const selected = s04Why === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS04Why(item.k);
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

    return (
      <div className="flex flex-col gap-3">
        <div className="rounded-2xl border border-orange-200 bg-orange-50/75 px-4 py-3 text-sm font-bold text-orange-950">
          Mari refleksikan penyelidikanmu!
        </div>

        <textarea
          rows={2}
          disabled={mode === 'next'}
          value={r1}
          onChange={(e) => {
            setR1(e.target.value);
            setFeedback(null);
          }}
          placeholder="1. Apa bedanya pengamatan dan dugaan?"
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
          placeholder="2. Mengapa dugaan perlu diuji dengan beberapa kasus?"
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
          placeholder="3. Apa yang kamu pelajari dari proses merevisi dugaan?"
          className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none"
        />
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE 5 · MISI 1 · OBSERVE & CONJECTURE"
      missionTitle="The Chamber of Conjectures · Ruang Dugaan"
      missionSubtitle="Mengamati pola, menyusun dugaan matematis, menguji dengan beberapa kasus, serta merevisi dugaan berdasarkan bukti."
      stageLabel={scene.tag}
      stageTip={scene.hint}
      stageFooter="Gunakan sentuhan layar atau tetikus · Dugaan diuji dengan bukti"
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1} dari ${SCENES.length} · Skor ${score}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      sceneIcon={scene.icon}
      kicker={scene.tag}
      title={finished ? 'Misi 1 Selesai!' : scene.title}
      description={finished ? 'Luar biasa! Dugaanmu kini berdasar bukti.' : scene.ins}
      feedback={feedback}
      actionLabel={
        finished
          ? onNextMission
            ? 'Lanjut ke Misi 2: Aula Bukti Matematis'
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
            title="Didactical Gate – Conjecture Gate"
            items={GATE_ITEMS}
            passedIds={passed}
          />
        </div>
      }
    />
  );
}
