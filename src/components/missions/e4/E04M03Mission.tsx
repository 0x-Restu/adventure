import React, { useRef, useState } from 'react';
import { ArrowRight, GraduationCap, Sparkles } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import {
  DidacticalGatePanel,
  NpcDialogCard,
  StackedFrac,
  VisualBarModel,
} from '../e3/FractionVisuals';

interface E04M03MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
  onNextMission?: () => void;
}

const SCENES = [
  {
    id: 'S11',
    tag: 'EXPLORE',
    speaker: 'Mentor Akademi',
    title: 'Satu situasi, banyak model',
    say: 'Perhatikan model berikut. Apakah lebih dari satu model bisa benar?',
    ins: 'Pilih semua model yang cocok untuk situasi ini.',
    hint: 'Pilih beberapa model',
  },
  {
    id: 'S12',
    tag: 'CHOOSE',
    speaker: 'Dosen Akademi',
    title: 'Model mana yang paling membantu?',
    say: 'Model mana yang paling efektif untuk menyelesaikan masalah ini?',
    ins: 'Pilih model, hitung hasilnya, dan pilih alasan.',
    hint: 'Pilih model & alasan',
  },
  {
    id: 'S13',
    tag: 'TRANSLATE',
    speaker: 'Mentor Akademi',
    title: 'Terjemahkan antarmodel',
    say: 'Ubah model area ke bentuk simbol, desimal, dan letaknya di garis bilangan!',
    ins: 'Isi pecahan, desimal, dan geser penanda ke posisi yang tepat.',
    hint: 'Lengkapi perubahan',
  },
  {
    id: 'S14',
    tag: 'ORGANIZE',
    speaker: 'Dosen Akademi',
    title: 'Susun alur pemodelan',
    say: 'Urutkan langkah pemodelan matematika yang tepat dalam situasi nyata!',
    ins: 'Ketuk langkah berurutan dari awal.',
    hint: 'Ketuk berurutan',
  },
  {
    id: 'S15',
    tag: 'REFLECT',
    speaker: 'Mentor Akademi',
    title: 'Refleksi misi 3',
    say: 'Tuliskan jawaban singkat untuk tiga pertanyaan refleksi berikut!',
    ins: 'Tulis jawabanmu dengan kata-katamu sendiri.',
    hint: 'Ketik jawabanmu',
  },
] as const;

const GATE_ITEMS = [
  { id: 'S12', text: 'Memilih model yang efektif sesuai situasi' },
  { id: 'S13', text: 'Menghubungkan antarrepresentasi secara konsisten' },
  { id: 'S14', text: 'Menyusun urutan proses pemodelan yang utuh' },
] as const;

const S14_LABELS: Record<string, string> = {
  '1': 'Pahami situasi',
  '2': 'Pilih informasi relevan',
  '3': 'Bangun model',
  '4': 'Hitung',
  '5': 'Interpretasi hasil',
  '6': 'Validasi',
  '7': 'Revisi (jika perlu)',
};

const S14_DISPLAY_ORDER = ['4', '2', '6', '1', '7', '3', '5'] as const;

const parseNum = (val: string) => {
  const cleaned = val.trim().replace(',', '.');
  if (!cleaned) return Number.NaN;
  return Number.parseFloat(cleaned);
};

export function E04M03Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
  onNextMission,
}: E04M03MissionProps) {
  const { play } = useGameAudio();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [passed, setPassed] = useState<Set<string>>(() => new Set());
  const [mode, setMode] = useState<'check' | 'next'>('check');
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // S11
  const [s11Sel, setS11Sel] = useState<Set<string>>(() => new Set());

  // S12
  const [s12Model, setS12Model] = useState('');
  const [s12Res, setS12Res] = useState('');
  const [s12Why, setS12Why] = useState('');

  // S13
  const [s13N, setS13N] = useState('');
  const [s13D, setS13D] = useState('');
  const [s13Dec, setS13Dec] = useState('');
  const [s13Pos, setS13Pos] = useState(0);
  const [draggingPin, setDraggingPin] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  // S14
  const [s14Seq, setS14Seq] = useState<string[]>([]);

  // S15
  const [r1, setR1] = useState('');
  const [r2, setR2] = useState('');
  const [r3, setR3] = useState('');

  const scene = SCENES[sceneIndex];

  const updatePosFromPointer = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    setS13Pos(Math.round(ratio * 10));
  };

  const handlePinPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (mode === 'next' || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    play('dragStart');
    setDraggingPin(true);
    updatePosFromPointer(e.clientX);
    setFeedback(null);
  };

  const handlePinPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingPin) return;
    updatePosFromPointer(e.clientX);
  };

  const handlePinPointerUp = () => {
    if (!draggingPin) return;
    play('snap');
    setDraggingPin(false);
  };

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
          `Akademi Model Universal selesai dengan skor ${score}/100. Siswa membandingkan berbagai model, memilih model simbol efektif untuk ¾ × 1,2 = 0,9, menerjemahkan antarrepresentasi, dan menyusun alur pemodelan.`,
          [
            'Mengenali beragam model yang sah untuk satu situasi',
            'Memilih model paling efektif sesuai konteks pecahan dan desimal',
            'Menerjemahkan antarrepresentasi dan menyusun 7 tahap siklus pemodelan',
          ],
        );
      }
      return;
    }

    setTries((prev) => prev + 1);

    if (scene.id === 'S11') {
      const joined = [...s11Sel].sort().join('|');
      if (!joined) {
        recordFail('Pilih dulu model yang menurutmu cocok.', []);
        return;
      }
      if (joined.includes('e')) {
        recordFail(
          'Membagikan ¾ kepada 2 kelompok berarti membagi (÷ 2), bukan mengalikan.',
          [...s11Sel],
        );
        return;
      }
      if (joined === 'a|b|c|d') {
        passScene(
          'Bagus! Situasi ini dapat dimodelkan dengan beberapa cara. Yang penting, modelnya menunjukkan pembagian ¾ menjadi 2 bagian sama.',
        );
      } else {
        recordFail(
          'Benar, tetapi masih ada model lain yang juga cocok. Situasi ini bisa dimodelkan lebih dari satu cara.',
          [...s11Sel],
        );
      }
      return;
    }

    if (scene.id === 'S12') {
      const resVal = parseNum(s12Res);
      const fields = [
        { label: 'Model', value: s12Model || '-' },
        { label: 'Hasil (liter)', value: s12Res || '-' },
        { label: 'Alasan', value: s12Why || '-' },
      ];
      if (!s12Model || !s12Why) {
        recordFail('Pilih model dan alasannya dulu, ya.', [], fields);
        return;
      }
      if (s12Model !== 'c') {
        recordFail(
          'Model itu bisa dipakai, tetapi untuk soal berisi pecahan dan desimal, model simbol lebih ringkas. Coba pilih lagi.',
          [s12Model],
          fields,
        );
        return;
      }
      if (s12Why !== 'a') {
        recordFail(
          'Alasannya perlu tentang efektivitas model untuk soal ini, bukan penampilan atau jumlah angka.',
          [s12Model, s12Why],
          fields,
        );
        return;
      }
      if (Math.abs(resVal - 0.9) > 1e-6) {
        recordFail('Hitung ¾ × 1,2: ¾ dari 1,2 sama dengan berapa?', [s12Model], fields);
        return;
      }
      passScene('Tepat! Model simbol menyederhanakan perhitungan: ¾ × 1,2 = 0,9 liter.');
      return;
    }

    if (scene.id === 'S13') {
      const n = parseNum(s13N);
      const d = parseNum(s13D);
      const dec = parseNum(s13Dec);
      const fields = [
        { label: 'Pecahan', value: `${s13N || '?'}/${s13D || '?'}` },
        { label: 'Desimal', value: s13Dec || '-' },
        { label: 'Garis bilangan', value: (s13Pos / 10).toString().replace('.', ',') },
      ];
      if (n !== 3 || d !== 5) {
        recordFail(
          'Model area menunjukkan berapa bagian yang diarsir dari berapa bagian seluruhnya?',
          [],
          fields,
        );
        return;
      }
      if (Math.abs(dec - 0.6) > 1e-6) {
        recordFail('Ubah ke per-sepuluh dulu: 3/5 = 6/10 = ?', [], fields);
        return;
      }
      if (s13Pos !== 6) {
        recordFail('Letakkan penanda tepat pada nilai desimal yang kamu temukan.', [], fields);
        return;
      }
      passScene(
        'Luar biasa! Kamu memetakan satu kuantitas ke beberapa representasi: ⅗, 0,6, dan posisi pada garis bilangan.',
      );
      return;
    }

    if (scene.id === 'S14') {
      if (s14Seq.length < 7) {
        recordFail('Susun ketujuh langkah dulu, ya.', s14Seq.map((k) => S14_LABELS[k]));
        return;
      }
      if (s14Seq.join('') === '1234567') {
        passScene(
          'Hebat! Urutanmu tepat. Pemodelan itu berulang: pahami, pilih, bangun, hitung, tafsirkan, validasi, lalu revisi jika perlu.',
        );
      } else {
        recordFail(
          'Mulai dari memahami situasi sebelum menghitung. Setelah ada hasil, tafsirkan dan validasi dulu sebelum merevisi.',
          s14Seq.map((k) => S14_LABELS[k]),
        );
      }
      return;
    }

    if (scene.id === 'S15') {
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
      if (/model|situasi|konteks|masuk akal|sesuai|visual|simbol|garis bilangan/i.test(texts.join(' '))) {
        passScene(
          'Refleksi yang sangat baik! Model yang baik sesuai situasi, dan beberapa model membantu kita memahami serta memeriksa jawaban.',
        );
      } else {
        recordFail(
          'Coba gunakan kata kunci seperti "model", "situasi", "visual", atau "simbol" dalam jawabanmu.',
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
    setS11Sel(new Set());
    setS12Model('');
    setS12Res('');
    setS12Why('');
    setS13N('');
    setS13D('');
    setS13Dec('');
    setS13Pos(0);
    setS14Seq([]);
    setR1('');
    setR2('');
    setR3('');
  };

  const renderStage = () => {
    if (finished) {
      return (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-indigo-50 p-4 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700 shadow-xs">
            <GraduationCap className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="font-display text-xl font-extrabold text-slate-900">Misi 3 Selesai!</h3>
          <p className="max-w-lg text-xs leading-relaxed text-slate-700 sm:text-sm">
            Kamu membandingkan model, memilih yang paling efektif, dan menyusun alur pemodelan.
          </p>
          <div className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-1.5 text-sm font-extrabold text-amber-800 shadow-xs">
            <Sparkles className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <span>Skor: {score} / 100</span>
          </div>
        </div>
      );
    }

    if (scene.id === 'S11') {
      return (
        <div className="flex flex-col gap-2.5">
          <div className="rounded-xl border border-amber-200 bg-amber-50/75 px-3 py-2 text-xs text-slate-800 sm:text-sm">
            <span className="font-extrabold text-amber-950">Situasi: </span>
            Sebanyak ¾ bagian kue dibagikan kepada 2 kelompok yang sama.
          </div>

          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {[
              { k: 'a', label: 'Model area: kue dibagi 2 sama besar' },
              { k: 'b', label: 'Model batang: ¾ dipotong 2 bagian' },
              { k: 'c', label: 'Garis bilangan: ¾ dibagi 2 lompatan' },
              { k: 'd', label: 'Model simbol: ¾ ÷ 2' },
              { k: 'e', label: 'Model simbol: ¾ × 2' },
            ].map((item) => {
              const selected = s11Sel.has(item.k);
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setFeedback(null);
                    setS11Sel((prev) => {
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

    if (scene.id === 'S12') {
      return (
        <div className="flex flex-col gap-2">
          <div className="rounded-xl border border-amber-200 bg-amber-50/75 px-3 py-2 text-xs font-medium text-slate-800">
            Dari 1,2 liter jus, ¾ bagian digunakan untuk acara sekolah. Berapa liter jus yang digunakan?
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {[
              { k: 'a', label: 'Model batang' },
              { k: 'b', label: 'Garis bilangan' },
              { k: 'c', label: 'Simbol: ¾ × 1,2' },
            ].map((item) => {
              const selected = s12Model === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS12Model(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[36px] rounded-xl border-2 px-2 py-1 text-xs font-extrabold transition-all ${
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

          <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50/90 p-2">
            <span className="font-display text-sm font-extrabold text-slate-800">Hasil:</span>
            <input
              type="text"
              inputMode="decimal"
              aria-label="Hasil dalam liter"
              placeholder="0,_"
              disabled={mode === 'next'}
              value={s12Res}
              onChange={(e) => {
                setS12Res(e.target.value);
                setFeedback(null);
              }}
              className="h-9 w-20 rounded-lg border-2 border-slate-300 bg-white text-center text-sm font-extrabold text-slate-900 focus:border-amber-500 focus:outline-none"
            />
            <span className="font-display text-sm font-extrabold text-slate-800">liter</span>
          </div>

          <div className="flex flex-col gap-1">
            <p className="text-[11px] font-extrabold tracking-wide text-slate-600 uppercase">Alasan</p>
            {[
              { k: 'a', label: 'Melibatkan desimal dan pecahan, simbol langsung menghitungnya.' },
              { k: 'b', label: 'Karena gambar lebih bagus.' },
              { k: 'c', label: 'Karena angkanya sedikit.' },
            ].map((item) => {
              const selected = s12Why === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS12Why(item.k);
                    setFeedback(null);
                  }}
                  className={`min-h-[34px] rounded-xl border-2 px-3 py-1 text-left text-xs font-bold transition-all ${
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

    if (scene.id === 'S13') {
      const displayVal = (s13Pos / 10).toString().replace('.', ',');
      return (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-center gap-3 rounded-xl border border-slate-200 bg-slate-50/90 p-2.5">
            <div className="w-36">
              <VisualBarModel n={3} d={5} accentClass="bg-amber-500 border-amber-600" />
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <div className="inline-flex flex-col items-center gap-0.5">
              <input
                type="text"
                inputMode="decimal"
                aria-label="Pembilang"
                placeholder="?"
                disabled={mode === 'next'}
                value={s13N}
                onChange={(e) => {
                  setS13N(e.target.value);
                  setFeedback(null);
                }}
                className="h-8 w-12 rounded-lg border-2 border-slate-300 bg-white text-center text-sm font-extrabold text-slate-900 focus:border-amber-500 focus:outline-none"
              />
              <span className="h-0.5 w-12 bg-slate-800" />
              <input
                type="text"
                inputMode="decimal"
                aria-label="Penyebut"
                placeholder="?"
                disabled={mode === 'next'}
                value={s13D}
                onChange={(e) => {
                  setS13D(e.target.value);
                  setFeedback(null);
                }}
                className="h-8 w-12 rounded-lg border-2 border-slate-300 bg-white text-center text-sm font-extrabold text-slate-900 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />

            <input
              type="text"
              inputMode="decimal"
              aria-label="Bentuk desimal"
              placeholder="0,_"
              disabled={mode === 'next'}
              value={s13Dec}
              onChange={(e) => {
                setS13Dec(e.target.value);
                setFeedback(null);
              }}
              className="h-9 w-16 rounded-lg border-2 border-slate-300 bg-white text-center text-sm font-extrabold text-slate-900 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-2.5">
            <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-slate-700">
              <span>Posisi pada garis bilangan:</span>
              <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs text-amber-900 tabular-nums">
                {displayVal}
              </span>
            </div>

            <div className="px-3 pt-4 pb-3">
              <div ref={trackRef} className="relative h-2.5 touch-none select-none rounded-full bg-slate-200">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-amber-400"
                  style={{ width: `${s13Pos * 10}%` }}
                />
                {Array.from({ length: 11 }, (_, tick) => (
                  <span
                    key={tick}
                    className="absolute top-3 -translate-x-1/2 text-[9px] font-bold text-slate-500 tabular-nums"
                    style={{ left: `${tick * 10}%` }}
                  >
                    {tick === 0 ? '0' : tick === 10 ? '1' : `0,${tick}`}
                  </span>
                ))}
                <button
                  type="button"
                  disabled={mode === 'next'}
                  aria-label="Penanda garis bilangan"
                  onPointerDown={handlePinPointerDown}
                  onPointerMove={handlePinPointerMove}
                  onPointerUp={handlePinPointerUp}
                  onPointerCancel={() => setDraggingPin(false)}
                  style={{ left: `${s13Pos * 10}%`, touchAction: 'none' }}
                  className="touch-none select-none absolute top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-amber-600 text-[10px] font-extrabold text-white shadow-md transition-transform active:scale-110"
                >
                  {displayVal}
                </button>
              </div>
            </div>

            <div className="mt-3">
              <input
                type="range"
                min={0}
                max={10}
                value={s13Pos}
                disabled={mode === 'next'}
                aria-label="Geser posisi garis bilangan"
                onChange={(e) => {
                  setS13Pos(Number(e.target.value));
                  setFeedback(null);
                }}
                className="touch-none h-2 w-full cursor-pointer accent-amber-600"
              />
            </div>
          </div>
        </div>
      );
    }

    if (scene.id === 'S14') {
      return (
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {S14_DISPLAY_ORDER.map((k) => {
              const orderIdx = s14Seq.indexOf(k);
              const selected = orderIdx > -1;
              return (
                <button
                  key={k}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setFeedback(null);
                    setS14Seq((prev) =>
                      prev.includes(k) ? prev.filter((item) => item !== k) : [...prev, k],
                    );
                  }}
                  className={`flex min-h-[34px] items-center justify-between gap-1 rounded-xl border-2 px-2 py-1 text-left text-[11px] font-bold transition-all ${
                    selected
                      ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                  }`}
                >
                  <span>{S14_LABELS[k]}</span>
                  {selected && (
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-600 text-[10px] font-extrabold text-white">
                      {orderIdx + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {Array.from({ length: 7 }, (_, slotIdx) => {
              const k = s14Seq[slotIdx];
              return (
                <div
                  key={slotIdx}
                  className={`flex min-h-[30px] items-center rounded-lg border px-2 py-1 text-[11px] font-bold ${
                    k
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                      : 'border-dashed border-slate-300 bg-slate-50 text-slate-500'
                  }`}
                >
                  <span>
                    {slotIdx + 1}. {k ? S14_LABELS[k] : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-2">
        <div className="rounded-xl border border-amber-200 bg-amber-50/75 px-3 py-2 text-xs font-bold text-amber-950 sm:text-sm">
          Mari refleksikan pengalamanmu di Akademi!
        </div>

        <input
          type="text"
          disabled={mode === 'next'}
          value={r1}
          onChange={(e) => {
            setR1(e.target.value);
            setFeedback(null);
          }}
          placeholder="1. Apa yang membuat suatu model baik?"
          className="h-10 w-full rounded-xl border-2 border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none sm:text-sm"
        />
        <input
          type="text"
          disabled={mode === 'next'}
          value={r2}
          onChange={(e) => {
            setR2(e.target.value);
            setFeedback(null);
          }}
          placeholder="2. Kapan kamu memakai model visual, simbol, atau garis bilangan?"
          className="h-10 w-full rounded-xl border-2 border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none sm:text-sm"
        />
        <input
          type="text"
          disabled={mode === 'next'}
          value={r3}
          onChange={(e) => {
            setR3(e.target.value);
            setFeedback(null);
          }}
          placeholder="3. Apa manfaat memiliki lebih dari satu model?"
          className="h-10 w-full rounded-xl border-2 border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none sm:text-sm"
        />
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE 4 · MISI 3"
      missionTitle="Akademi Model Universal"
      stageLabel={scene.tag}
      stageTip={scene.hint}
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1} dari ${SCENES.length} · Skor ${score}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      kicker={scene.tag}
      title={finished ? 'Misi 3 Selesai!' : scene.title}
      description={finished ? 'Luar biasa! Kamu lulus dari Akademi.' : scene.ins}
      feedback={feedback}
      actionLabel={
        finished
          ? onNextMission
            ? 'Lanjut ke Misi 4: Dewan Empat Kerajaan'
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
      stageContent={renderStage()}
      panelExtras={
        <div className="flex flex-col gap-2">
          <NpcDialogCard speaker={scene.speaker} text={scene.say} />
          <DidacticalGatePanel
            title="Didactical Gate – Modelling Strategy"
            items={GATE_ITEMS}
            passedIds={passed}
          />
        </div>
      }
    />
  );
}
