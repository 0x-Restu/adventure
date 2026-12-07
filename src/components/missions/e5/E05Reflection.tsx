import { useEffect, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import { DidacticalGatePanel, NpcDialogCard } from '../e3/FractionVisuals';

interface E05ReflectionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
}

const SCENES = [
  {
    id: 'E5-S21',
    tag: 'RECAP',
    speaker: 'Pemandu Kebijaksanaan',
    avatar: '🦉',
    icon: '🔍',
    title: 'Menengok perjalanan',
    say: 'Kamu telah menyelesaikan 4 misi di Menara Penalaran! Mari kita lihat kembali apa yang sudah kamu pelajari.',
    ins: 'Ketuk setiap artefak untuk mengingatnya, lalu mulai refleksi.',
    hint: 'Ketuk artefak',
  },
  {
    id: 'E5-S22',
    tag: 'CONJECTURE',
    speaker: 'Pemandu Kebijaksanaan',
    avatar: '🦉',
    icon: '🔮',
    title: 'Dugaan dan bukti',
    say: 'Apa yang membedakan dugaan matematis dengan tebakan? Mengapa dugaan perlu diuji dengan beberapa kasus?',
    ins: 'Tulis jawaban singkat untuk kedua pertanyaan.',
    hint: 'Ketik jawabanmu',
  },
  {
    id: 'E5-S23',
    tag: 'JUSTIFY',
    speaker: 'Pemandu Kebijaksanaan',
    avatar: '🦉',
    icon: '⚖️',
    title: 'Alasan yang kuat',
    say: 'Menurutmu, apa yang membuat suatu alasan (mathematical justification) menjadi kuat?',
    ins: 'Pilih semua ciri alasan yang kuat.',
    hint: 'Pilih beberapa',
  },
  {
    id: 'E5-S24',
    tag: 'STRATEGY',
    speaker: 'Pemandu Kebijaksanaan',
    avatar: '🦉',
    icon: '🖼️',
    title: 'Strategi terbaik',
    say: 'Apakah strategi tercepat selalu merupakan strategi terbaik? Jelaskan pendapatmu!',
    ins: 'Pilih pendapatmu dan tulis alasanmu.',
    hint: 'Pilih & jelaskan',
  },
  {
    id: 'E5-S25',
    tag: 'GENERALIZE',
    speaker: 'Pemandu Kebijaksanaan',
    avatar: '🦉',
    icon: '⛰️',
    title: 'Syarat generalisasi',
    say: 'Apakah suatu generalisasi perlu disertai syarat atau kondisi? Berikan contohnya!',
    ins: 'Pilih pendapatmu, lalu lengkapi generalisasi dengan syarat yang tepat.',
    hint: 'Lengkapi generalisasi',
  },
  {
    id: 'E5-S26',
    tag: 'AFFECT',
    speaker: 'Pemandu Kebijaksanaan',
    avatar: '🦉',
    icon: '🌟',
    title: 'Refleksi perasaan dan keyakinan',
    say: 'Bagian mana yang paling menantang bagimu pada Episode 5? Seberapa yakin kamu sekarang ketika harus menjelaskan alasan matematis?',
    ins: 'Pilih satu atau lebih tantangan, lalu pilih bintang keyakinan. Tidak ada jawaban salah.',
    hint: 'Pilih jujur',
  },
] as const;

const GATE_ITEMS = [
  { id: 'E5-S22', text: 'Menjelaskan perbedaan dugaan dan tebakan' },
  { id: 'E5-S23', text: 'Mengidentifikasi ciri alasan yang kuat' },
  { id: 'E5-S24', text: 'Menilai strategi berdasarkan beberapa kriteria' },
] as const;

const S21_ARTIFACTS = [
  { k: 'conjecture', icon: '🔮', title: 'Dugaan', sub: 'Conjecture' },
  { k: 'evidence', icon: '⚖️', title: 'Bukti', sub: 'Evidence' },
  { k: 'strategy', icon: '🖼️', title: 'Strategi', sub: 'Strategy' },
  { k: 'generalize', icon: '⛰️', title: 'Generalisasi', sub: 'Generalization' },
] as const;

const S26_CHALLENGES = [
  { k: 'a', label: 'Menyusun dugaan' },
  { k: 'b', label: 'Menjelaskan alasan' },
  { k: 'c', label: 'Membandingkan strategi' },
  { k: 'd', label: 'Menemukan counterexample' },
  { k: 'e', label: 'Menyusun generalisasi' },
] as const;

export function E05Reflection({ onComplete, onRecordWrong, onBackToMap }: E05ReflectionProps) {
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
  const [s22R1, setS22R1] = useState('');
  const [s22R2, setS22R2] = useState('');
  // S23
  const [s23Sel, setS23Sel] = useState<Set<string>>(() => new Set());
  // S24
  const [s24Q, setS24Q] = useState('');
  const [s24R1, setS24R1] = useState('');
  // S25
  const [s25P, setS25P] = useState('');
  const [s25C, setS25C] = useState('');
  const [s25R, setS25R] = useState('');
  // S26
  const [s26Chall, setS26Chall] = useState<Set<string>>(() => new Set());
  const [s26Conf, setS26Conf] = useState('');

  const scene = SCENES[sceneIndex];

  const challengeLabels = S26_CHALLENGES.filter((c) => s26Chall.has(c.k)).map((c) => c.label);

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
    const nextScore = Math.min(60, score + earned);
    setScore(nextScore);
    setPassed((prev) => new Set(prev).add(scene.id));
    setMode('next');
    play(sceneIndex === SCENES.length - 1 ? 'complete' : 'correct');
    setFeedback({ message: msg, isSuccess: true });
  };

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
          `Refleksi Episode 5 selesai (${score}/60). Tantangan utama: ${challengeLabels.join(', ') || '-'} · Keyakinan: ${'⭐'.repeat(Number(s26Conf) || 0) || '-'}.`,
          [
            'Membedakan dugaan berbasis pola dengan tebakan acak',
            'Menilai kekuatan alasan dan strategi berdasarkan kejelasan serta tujuan',
            'Merumuskan syarat keberlakuan generalisasi perkalian pecahan',
          ],
        );
      }
      return;
    }

    setTries((prev) => prev + 1);

    if (scene.id === 'E5-S21') {
      passScene('Siap! Ayo kita ingat kembali perjalanan penalaranmu.');
      return;
    }

    if (scene.id === 'E5-S22') {
      const texts = [s22R1.trim(), s22R2.trim()];
      const fields = [
        { label: 'Jawaban 1', value: texts[0] || '(kosong)' },
        { label: 'Jawaban 2', value: texts[1] || '(kosong)' },
      ];
      if (texts.some((t) => t.length < 10)) {
        recordFail(
          'Tulis tiap jawaban sedikit lebih panjang, ya. Tidak ada jawaban yang salah!',
          [],
          fields,
        );
        return;
      }
      if (/pola|pengamatan|uji|kasus|bukti|alasan|contoh/i.test(texts.join(' '))) {
        passScene(
          'Refleksi yang baik! Dugaan lahir dari pola dan pengamatan, lalu diuji dengan banyak kasus supaya tidak sekadar tebakan.',
        );
      } else {
        recordFail(
          'Coba gunakan kata seperti "pola", "uji", "kasus", atau "bukti" dalam jawabanmu.',
          [],
          fields,
        );
      }
      return;
    }

    if (scene.id === 'E5-S23') {
      const joined = [...s23Sel].sort().join('|');
      if (joined === 'a|b|d') {
        passScene(
          'Tepat! Alasan yang kuat terhubung dengan konsep, didukung bukti, dan menjelaskan mengapa sesuatu benar.',
        );
      } else if (joined.includes('c')) {
        recordFail(
          'Hanya mengulang rumus belum menjelaskan mengapa. Pikirkan alasan yang menyentuh makna.',
          [...s23Sel],
        );
      } else {
        recordFail('Masih ada ciri alasan kuat yang belum kamu pilih.', [...s23Sel]);
      }
      return;
    }

    if (scene.id === 'E5-S24') {
      if (!s24Q) {
        recordFail('Pilih satu pendapat dulu, ya.', []);
        return;
      }
      if (s24Q !== 'a') {
        recordFail(
          'Pertimbangkan tujuan dan konteksnya: apakah cepat selalu cukup untuk menjelaskan "mengapa"?',
          [s24Q],
        );
        return;
      }
      if (s24R1.trim().length < 8) {
        recordFail('Tuliskan alasanmu sedikit lebih panjang, ya.', [s24Q], [
          { label: 'Alasan', value: s24R1.trim() || '(kosong)' },
        ]);
        return;
      }
      passScene(
        'Pendapat yang bijak! Strategi cepat berguna, tetapi strategi terbaik bergantung pada tujuan, kejelasan, dan konteks.',
      );
      return;
    }

    if (scene.id === 'E5-S25') {
      if (!s25P || !s25C || !s25R) {
        recordFail('Lengkapi ketiga bagian dulu, ya.', [s25P || '-', s25C || '-', s25R || '-']);
        return;
      }
      if (s25P !== 'a') {
        recordFail(
          'Apakah "perkalian membuat bilangan lebih kecil" berlaku untuk 5 × 2? Syarat membantu menjaga kebenarannya.',
          [s25P],
        );
        return;
      }
      if (s25C === 'a' && s25R === 'x') {
        passScene(
          'Tepat! Generalisasi yang baik menyebut syaratnya: bilangan positif dikali pecahan antara 0 dan 1 → hasil lebih kecil.',
        );
      } else {
        recordFail(
          'Cek lagi: syarat harus spesifik dan hasilnya harus sesuai dengan contoh yang pernah kamu uji.',
          [s25P, s25C, s25R],
        );
      }
      return;
    }

    if (scene.id === 'E5-S26') {
      if (s26Chall.size === 0 || !s26Conf) {
        recordFail(
          'Pilih minimal satu tantangan dan jumlah bintang dulu, ya.',
          challengeLabels,
          [{ label: 'Keyakinan', value: s26Conf || '-' }],
        );
        return;
      }
      passScene(
        Number(s26Conf) >= 4
          ? 'Hebat! Keyakinanmu menunjukkan kemajuan penalaranmu.'
          : 'Terima kasih sudah jujur. Keyakinan tumbuh seiring latihan dan keberanian menjelaskan alasan.',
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
    setS22R1('');
    setS22R2('');
    setS23Sel(new Set());
    setS24Q('');
    setS24R1('');
    setS25P('');
    setS25C('');
    setS25R('');
    setS26Chall(new Set());
    setS26Conf('');
  };

  const renderStage = () => {
    if (finished) {
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-amber-50 p-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-3xl shadow-xs">
            🦉
          </div>
          <h3 className="font-display text-2xl font-extrabold text-slate-900">
            Episode 5 Selesai!
          </h3>
          <p className="max-w-lg text-sm leading-relaxed text-slate-700">
            Kamu merefleksikan dugaan, bukti, justifikasi, strategi, counterexample, dan generalisasi
            sepanjang Menara Penalaran.
          </p>
          <p className="text-sm font-extrabold text-orange-800">
            🏅 Reasoning Master Badge diperoleh!
          </p>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-orange-300 bg-white px-5 py-2.5 text-base font-extrabold text-orange-800 shadow-xs">
            <Sparkles className="h-4 w-4 text-orange-600" aria-hidden="true" />
            <span>Skor refleksi: {score} / 60</span>
          </div>
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white/90 p-3.5 text-left text-xs font-semibold text-slate-700">
            <p>
              <strong>Tantangan utama:</strong> {challengeLabels.join(', ') || '-'}
            </p>
            <p className="mt-1">
              <strong>Keyakinan:</strong> {'⭐'.repeat(Number(s26Conf) || 0) || '-'}
            </p>
          </div>
        </div>
      );
    }

    if (scene.id === 'E5-S21') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-orange-200 bg-orange-50/75 px-4 py-3 text-sm font-bold text-orange-950">
            Kamu telah menyelesaikan 4 misi di Menara Penalaran!
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {S21_ARTIFACTS.map((item) => {
              const done = s21Done.has(item.k);
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS21Done((prev) => {
                      const next = new Set(prev);
                      if (next.has(item.k)) next.delete(item.k);
                      else next.add(item.k);
                      return next;
                    });
                  }}
                  className={`flex min-h-[104px] flex-col items-center justify-center gap-1 rounded-2xl border-2 p-3 text-center transition-all ${
                    done
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-950 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300'
                  }`}
                >
                  <span className="text-3xl" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="text-xs font-extrabold">{item.title}</span>
                  <span className="text-[11px] font-semibold text-slate-500">{item.sub}</span>
                  {done && <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (scene.id === 'E5-S22') {
      return (
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl border border-orange-200 bg-orange-50/75 px-4 py-3 text-sm font-bold text-orange-950">
            Refleksikan dugaan dan bukti!
          </div>

          <textarea
            rows={3}
            disabled={mode === 'next'}
            value={s22R1}
            onChange={(e) => {
              setS22R1(e.target.value);
              setFeedback(null);
            }}
            placeholder="1. Apa yang membedakan dugaan matematis dengan tebakan?"
            className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none"
          />
          <textarea
            rows={3}
            disabled={mode === 'next'}
            value={s22R2}
            onChange={(e) => {
              setS22R2(e.target.value);
              setFeedback(null);
            }}
            placeholder="2. Mengapa dugaan perlu diuji dengan beberapa kasus?"
            className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none"
          />
        </div>
      );
    }

    if (scene.id === 'E5-S23') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-orange-200 bg-orange-50/75 px-4 py-3 text-sm font-bold text-orange-950">
            Pilih semua yang sesuai:
          </div>

          <div className="flex flex-col gap-2">
            {[
              { k: 'a', label: 'Ada hubungan dengan konsep.' },
              { k: 'b', label: 'Didukung oleh bukti atau contoh.' },
              { k: 'c', label: 'Hanya mengulang rumus.' },
              { k: 'd', label: 'Menjelaskan mengapa benar.' },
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

    if (scene.id === 'E5-S24') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-orange-200 bg-orange-50/75 px-4 py-3 text-sm font-bold text-orange-950">
            Strategi A (model area) vs Strategi B (algoritma)
          </div>

          <div className="flex flex-col gap-2">
            {[
              {
                k: 'a',
                label: 'Tidak selalu: strategi terbaik bergantung pada tujuan dan kejelasan alasan.',
              },
              { k: 'b', label: 'Ya, strategi tercepat selalu yang terbaik.' },
              { k: 'c', label: 'Ya, karena rumus selalu benar.' },
            ].map((item) => (
              <button
                key={item.k}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS24Q(item.k);
                  setFeedback(null);
                }}
                className={`min-h-[48px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
                  s24Q === item.k
                    ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <textarea
            rows={3}
            disabled={mode === 'next'}
            value={s24R1}
            onChange={(e) => {
              setS24R1(e.target.value);
              setFeedback(null);
            }}
            placeholder="Menurutku … karena …"
            className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none"
          />
        </div>
      );
    }

    if (scene.id === 'E5-S25') {
      return (
        <div className="flex flex-col gap-4">
          <div>
            <p className="mb-2 text-sm font-extrabold text-orange-950">
              Apakah generalisasi perlu syarat?
            </p>
            <div className="flex flex-col gap-2">
              {[
                { k: 'a', label: 'Ya, perlu syarat agar benar dan batas berlakunya jelas.' },
                { k: 'b', label: 'Tidak, generalisasi selalu berlaku untuk semua kasus.' },
              ].map((item) => (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS25P(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[46px] rounded-2xl border-2 px-4 py-2 text-left text-sm font-bold transition-all ${
                    s25P === item.k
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
            <p className="mb-2 text-sm font-extrabold text-orange-950">Jika …</p>
            <div className="flex flex-col gap-2">
              {[
                { k: 'a', label: 'bilangan positif dikalikan pecahan antara 0 dan 1' },
                { k: 'b', label: 'bilangan dikalikan bilangan apa pun' },
              ].map((item) => (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS25C(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[46px] rounded-2xl border-2 px-4 py-2 text-left text-sm font-bold transition-all ${
                    s25C === item.k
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
            <p className="mb-2 text-sm font-extrabold text-orange-950">maka hasil perkaliannya …</p>
            <div className="flex flex-col gap-2">
              {[
                { k: 'x', label: 'lebih kecil daripada bilangan awal' },
                { k: 'y', label: 'lebih besar daripada bilangan awal' },
              ].map((item) => (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS25R(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[46px] rounded-2xl border-2 px-4 py-2 text-left text-sm font-bold transition-all ${
                    s25R === item.k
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

    return (
      <div className="flex flex-col gap-4">
        <div>
          <p className="mb-2 text-sm font-extrabold text-slate-800">
            Bagian mana yang paling menantang?
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {S26_CHALLENGES.map((item) => {
              const selected = s26Chall.has(item.k);
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setFeedback(null);
                    setS26Chall((prev) => {
                      const next = new Set(prev);
                      if (next.has(item.k)) next.delete(item.k);
                      else next.add(item.k);
                      return next;
                    });
                  }}
                  className={`min-h-[46px] rounded-2xl border-2 px-4 py-2 text-left text-sm font-bold transition-all ${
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

        <div>
          <p className="mb-2 text-sm font-extrabold text-slate-800">
            Seberapa yakin kamu menjelaskan alasan matematis?
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
            {[1, 2, 3, 4, 5].map((n) => {
              const key = String(n);
              const selected = s26Conf === key;
              return (
                <button
                  key={key}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('star');
                    setS26Conf(key);
                    setFeedback(null);
                  }}
                  className={`min-h-[48px] rounded-2xl border-2 px-2 py-2 text-sm font-bold transition-all ${
                    selected
                      ? 'border-orange-500 bg-orange-50 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-orange-300'
                  }`}
                >
                  {'⭐'.repeat(n)}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE REFLECTION (E5)"
      missionTitle="The Chamber of Reasoned Wisdom · Ruang Kebijaksanaan Bernalar"
      missionSubtitle="Merefleksikan proses penalaran matematis (dugaan, bukti, justifikasi, strategi, counterexample, generalisasi), pengalaman belajar, dan perubahan rasa percaya diri terhadap matematika."
      stageLabel={scene.tag}
      stageTip={scene.hint}
      stageFooter="Musik tenang mengiringi ruang refleksi · Semua jawaban jujur dihargai"
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1} dari ${SCENES.length} · Skor ${score}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      sceneIcon={scene.icon}
      kicker={scene.tag}
      title={finished ? 'Episode 5 Selesai!' : scene.title}
      description={finished ? 'Luar biasa! Penalaranmu semakin tajam.' : scene.ins}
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
      tinyNote="Kamu bisa mengubah jawaban sebelum memeriksa."
      stageContent={renderStage()}
      panelExtras={
        <div className="flex flex-col gap-3">
          <NpcDialogCard avatar={scene.avatar} speaker={scene.speaker} text={scene.say} />
          <DidacticalGatePanel
            title="Indikator Refleksi & Keberhasilan"
            items={GATE_ITEMS}
            passedIds={passed}
          />
        </div>
      }
    />
  );
}
