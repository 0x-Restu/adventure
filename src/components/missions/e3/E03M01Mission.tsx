import React, { useRef, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import {
  DidacticalGatePanel,
  NpcDialogCard,
  StackedFrac,
  VisualBarModel,
} from './FractionVisuals';

interface E03M01MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
  onNextMission?: () => void;
}

const SCENES = [
  {
    id: 'S01',
    tag: 'EXPLORE',
    icon: '💎',
    title: 'Melihat kuantitas yang sama',
    npc: 'Coba amati bagian yang diarsir! Representasi mana yang menunjukkan jumlah yang sama dengan gambar?',
    ins: 'Pilih semua representasi yang sesuai dengan model, lalu periksa.',
    hint: 'Ketuk kartu untuk memilih',
  },
  {
    id: 'S02',
    tag: 'MATCH',
    icon: '🪞',
    title: 'Pasangan cermin',
    npc: 'Danau kristal dapat menyala jika kamu memasangkan pecahan dengan desimal yang memiliki nilai sama.',
    ins: 'Ketuk satu pecahan, lalu ketuk desimal pasangannya.',
    hint: 'Ketuk untuk memasangkan',
  },
  {
    id: 'S03',
    tag: 'LOCATE',
    icon: '📏',
    title: 'Letakkan pada garis bilangan',
    npc: 'Letakkan ³⁄₅ dan 0,6 pada garis bilangan! Apakah keduanya berada pada posisi yang sama?',
    ins: 'Geser kedua penanda sampai tepat pada angkanya.',
    hint: 'Geser penanda atau slider',
  },
  {
    id: 'S04',
    tag: 'TRANSFORM',
    icon: '🔄',
    title: 'Mengubah bentuk, nilai tetap',
    npc: 'Perhatikan! Satu kuantitas yang sama ditampilkan dalam berbagai bentuk. Menurutmu, apa yang berubah dan apa yang tetap?',
    ins: 'Pilih jawaban untuk kedua pertanyaan.',
    hint: 'Pilih dari menu',
  },
  {
    id: 'S05',
    tag: 'REFLECT',
    icon: '✨',
    title: 'Refleksi misi 1',
    npc: 'Sekarang, refleksikan apa yang kamu pelajari dari Misi 1 ini!',
    ins: 'Tuliskan jawabanmu dengan kata-katamu sendiri (minimal beberapa kata).',
    hint: 'Ketik jawabanmu',
  },
] as const;

const GATE_ITEMS = [
  {
    id: 'S01',
    text: 'Mengidentifikasi kuantitas yang sama dalam representasi visual, pecahan, dan desimal',
  },
  {
    id: 'S02',
    text: 'Menunjukkan keterkaitan antarrepresentasi dengan alasan yang benar',
  },
  {
    id: 'S03',
    text: 'Menyatakan bahwa representasi berbeda tidak mengubah nilai kuantitas',
  },
] as const;

const S02_PAIRS: Record<string, string> = {
  '1/4': '0,25',
  '1/2': '0,5',
  '3/4': '0,75',
};

export function E03M01Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
  onNextMission,
}: E03M01MissionProps) {
  const { play } = useGameAudio();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [passed, setPassed] = useState<Set<string>>(() => new Set());
  const [mode, setMode] = useState<'check' | 'next'>('check');
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // S01
  const [s01Sel, setS01Sel] = useState<Set<string>>(() => new Set());
  // S02
  const [s02CurrentFrac, setS02CurrentFrac] = useState<string | null>(null);
  const [s02Done, setS02Done] = useState<Set<string>>(() => new Set());
  // S03
  const [posFrac, setPosFrac] = useState(0);
  const [posDec, setPosDec] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const [draggingMarker, setDraggingMarker] = useState<'a' | 'b' | null>(null);
  // S04
  const [q1, setQ1] = useState('');
  const [q2, setQ2] = useState('');
  // S05
  const [r1, setR1] = useState('');
  const [r2, setR2] = useState('');

  const scene = SCENES[sceneIndex];

  const updateMarkerFromPointer = (clientX: number, marker: 'a' | 'b') => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const step = Math.round(ratio * 10);
    if (marker === 'a') setPosFrac(step);
    else setPosDec(step);
  };

  const handleMarkerPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    marker: 'a' | 'b',
  ) => {
    if (mode === 'next' || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    play('dragStart');
    setDraggingMarker(marker);
    updateMarkerFromPointer(e.clientX, marker);
    setFeedback(null);
  };

  const handleMarkerPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingMarker) return;
    updateMarkerFromPointer(e.clientX, draggingMarker);
  };

  const handleMarkerPointerUp = () => {
    if (!draggingMarker) return;
    play('snap');
    setDraggingMarker(null);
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
      prompt: scene.npc,
      outcome: 'salah',
      feedback: msg,
      answer: { selected, fields },
    });
  };

  const passCurrentScene = (msg: string) => {
    const attemptIndex = tries + 1;
    const earned = attemptIndex === 1 ? 20 : 10;
    const nextScore = Math.min(100, score + earned);
    setScore(nextScore);
    const nextPassed = new Set(passed);
    nextPassed.add(scene.id);
    setPassed(nextPassed);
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
        play('star');
        onComplete(
          score,
          `Menyelesaikan Danau Cermin Kristal (1/2 = 0,5; pasangan cermin 1/4, 1/2, 3/4; garis bilangan 3/5 = 0,6; dan refleksi kesetaraan kuantitas).`,
          [
            'Mengidentifikasi kuantitas yang sama dalam representasi visual, pecahan, dan desimal',
            'Menunjukkan keterkaitan antarrepresentasi dan bahwa bentuk berbeda tidak mengubah nilai',
          ],
        );
      }
      return;
    }

    setTries((t) => t + 1);

    if (sceneIndex === 0) {
      const key = [...s01Sel].sort().join('');
      if (key === 'ab') {
        passCurrentScene(
          'Bagus! Setengah bagian (½) juga dapat ditulis sebagai 0,5. Keduanya menunjukkan jumlah yang sama.',
        );
      } else if (key === 'a' || key === 'b') {
        recordFail(
          'Hampir! Masih ada satu representasi lain yang nilainya sama. Berapa bagian dari keseluruhan yang diarsir?',
          [...s01Sel],
        );
      } else {
        recordFail(
          'Belum tepat. Lihat lagi: dari 2 bagian yang sama besar, berapa yang diarsir? Lalu cari bentuk lain untuk nilai itu.',
          [...s01Sel],
        );
      }
      return;
    }

    if (sceneIndex === 1) {
      if (s02Done.size === 3) {
        passCurrentScene(
          'Sempurna! Setiap pecahan dan desimal yang kamu pasangkan menunjukkan kuantitas yang sama.',
        );
      } else {
        recordFail('Pasangkan ketiga kartu dulu, ya.', Array.from(s02Done));
      }
      return;
    }

    if (sceneIndex === 2) {
      if (posFrac === 6 && posDec === 6) {
        passCurrentScene(
          'Tepat! ³⁄₅ = 6⁄10 = 0,6. Keduanya berada pada posisi yang sama pada garis bilangan.',
        );
      } else if (posFrac === posDec) {
        recordFail(
          'Keduanya sudah sama, tetapi belum tepat. ³⁄₅ berarti 3 dari 5 bagian: 0,2 + 0,2 + 0,2 = ?',
          [],
          [
            { label: 'Posisi 3/5', value: (posFrac / 10).toFixed(1).replace('.', ',') },
            { label: 'Posisi 0,6', value: (posDec / 10).toFixed(1).replace('.', ',') },
          ],
        );
      } else {
        recordFail(
          'Posisinya belum sama. Jika dua representasi bernilai sama, letaknya juga harus sama.',
          [],
          [
            { label: 'Posisi 3/5', value: (posFrac / 10).toFixed(1).replace('.', ',') },
            { label: 'Posisi 0,6', value: (posDec / 10).toFixed(1).replace('.', ',') },
          ],
        );
      }
      return;
    }

    if (sceneIndex === 3) {
      if (!q1 || !q2) {
        recordFail('Jawab kedua pertanyaan dulu, ya.', [], [
          { label: 'Apa yang berubah?', value: q1 || '-' },
          { label: 'Apa yang tetap?', value: q2 || '-' },
        ]);
      } else if (q1 === 'bentuk' && q2 === 'nilai') {
        passCurrentScene(
          'Tepat! Yang berubah adalah cara menuliskannya, sedangkan kuantitasnya tetap sama.',
        );
      } else {
        recordFail(
          'Hampir. Lihat ¾ dan 0,75: tulisannya berbeda, tapi banyaknya sama atau berbeda?',
          [],
          [
            { label: 'Apa yang berubah?', value: q1 },
            { label: 'Apa yang tetap?', value: q2 },
          ],
        );
      }
      return;
    }

    if (r1.trim().length < 10 || r2.trim().length < 10) {
      recordFail('Ceritakan sedikit lebih panjang, ya. Tidak ada jawaban yang salah!', [], [
        { label: 'Dua bentuk nilai sama', value: r1.trim() || '-' },
        { label: 'Representasi membantu', value: r2.trim() || '-' },
      ]);
    } else {
      passCurrentScene(
        'Refleksi yang sangat baik! Pecahan, desimal, dan gambar dapat menunjukkan kuantitas yang sama.',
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
    setS01Sel(new Set());
    setS02CurrentFrac(null);
    setS02Done(new Set());
    setPosFrac(0);
    setPosDec(0);
    setQ1('');
    setQ2('');
    setR1('');
    setR2('');
  };

  const renderStage = () => {
    if (finished) {
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-teal-200 bg-gradient-to-b from-teal-50 via-cyan-50 to-white p-6 text-center shadow-xs">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-500 text-3xl text-white shadow-md">
            🎉
          </div>
          <h3 className="font-display text-2xl font-extrabold text-slate-900">Misi 1 Selesai!</h3>
          <p className="max-w-md text-sm text-slate-700">
            Kamu menemukan bahwa pecahan, desimal, dan model visual dapat menunjukkan kuantitas yang sama.
          </p>
          <div className="rounded-2xl border border-teal-200 bg-white px-5 py-2.5 font-display text-lg font-extrabold text-teal-800">
            Skor: {score} / 100
          </div>
        </div>
      );
    }

    if (sceneIndex === 0) {
      const options = [
        { key: 'a', content: <StackedFrac n={1} d={2} /> },
        { key: 'b', content: <span className="font-display text-2xl font-extrabold">0,5</span> },
        { key: 'c', content: <span className="font-display text-2xl font-extrabold">0,2</span> },
        { key: 'd', content: <StackedFrac n={2} d={3} /> },
      ];
      return (
        <div
          className={`flex flex-col items-center gap-4 rounded-2xl border p-4 transition-all sm:p-6 ${
            mode === 'next'
              ? 'border-emerald-300 bg-emerald-50/70 shadow-sm'
              : 'border-cyan-200 bg-gradient-to-b from-cyan-50/80 to-teal-50/60'
          }`}
        >
          <p className="font-display text-sm font-extrabold text-slate-800 sm:text-base">
            Perhatikan gambar berikut!
          </p>
          <VisualBarModel n={1} d={2} />
          <div className="grid w-full max-w-md grid-cols-2 gap-3 sm:grid-cols-4">
            {options.map((opt) => {
              const picked = s01Sel.has(opt.key);
              return (
                <button
                  key={opt.key}
                  type="button"
                  disabled={mode === 'next'}
                  aria-pressed={picked}
                  onClick={() => {
                    play('click');
                    const next = new Set(s01Sel);
                    if (next.has(opt.key)) next.delete(opt.key);
                    else next.add(opt.key);
                    setS01Sel(next);
                    setFeedback(null);
                  }}
                  className={`flex min-h-[76px] items-center justify-center rounded-2xl border-2 p-3 transition-all ${
                    picked
                      ? 'border-teal-600 bg-teal-50 text-teal-900 ring-2 ring-teal-200 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-teal-300'
                  }`}
                >
                  {opt.content}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (sceneIndex === 1) {
      const fracs = ['1/4', '1/2', '3/4'];
      const decs = ['0,75', '0,25', '0,5'];

      const handlePickDec = (dec: string) => {
        if (!s02CurrentFrac || mode === 'next') return;
        const alreadyMatched = Array.from(s02Done).some((f) => S02_PAIRS[f] === dec);
        if (alreadyMatched) return;

        if (S02_PAIRS[s02CurrentFrac] === dec) {
          play('snap');
          const nextDone = new Set(s02Done);
          nextDone.add(s02CurrentFrac);
          setS02Done(nextDone);
          setS02CurrentFrac(null);
          setFeedback({ message: 'Pasangan benar! Nilainya sama.', isSuccess: true });
        } else {
          setTries((t) => t + 1);
          recordFail(
            'Belum cocok. Coba bandingkan: ¼ = 0,25 dan ½ = 0,5. Ingat, ¾ adalah tiga kali ¼.',
            [`${s02CurrentFrac} -> ${dec}`],
          );
          setS02CurrentFrac(null);
        }
      };

      return (
        <div
          className={`flex flex-col gap-4 rounded-2xl border p-4 sm:p-6 ${
            mode === 'next'
              ? 'border-emerald-300 bg-emerald-50/70'
              : 'border-cyan-200 bg-gradient-to-b from-cyan-50/80 to-teal-50/60'
          }`}
        >
          <p className="text-center font-display text-sm font-extrabold text-slate-800 sm:text-base">
            Pasangkan pecahan dan desimal yang ekuivalen!
          </p>
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            <div className="flex flex-col gap-2.5">
              <p className="text-center text-xs font-extrabold text-teal-800 uppercase">Pecahan</p>
              {fracs.map((f) => {
                const [n, d] = f.split('/');
                const matched = s02Done.has(f);
                const selected = s02CurrentFrac === f;
                return (
                  <button
                    key={f}
                    type="button"
                    disabled={matched || mode === 'next'}
                    onClick={() => {
                      play('click');
                      setS02CurrentFrac(f);
                      setFeedback(null);
                    }}
                    className={`flex min-h-[68px] items-center justify-center gap-2 rounded-2xl border-2 px-3 py-2 transition-all ${
                      matched
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                        : selected
                          ? 'border-teal-600 bg-teal-50 text-teal-950 ring-2 ring-teal-200'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-teal-300'
                    }`}
                  >
                    <StackedFrac n={n} d={d} size="sm" />
                    {matched && <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2.5">
              <p className="text-center text-xs font-extrabold text-sky-800 uppercase">Desimal</p>
              {decs.map((dec) => {
                const matched = Array.from(s02Done).some((f) => S02_PAIRS[f] === dec);
                return (
                  <button
                    key={dec}
                    type="button"
                    disabled={matched || mode === 'next'}
                    onClick={() => handlePickDec(dec)}
                    className={`flex min-h-[68px] items-center justify-center gap-2 rounded-2xl border-2 px-3 py-2 font-display text-xl font-extrabold transition-all ${
                      matched
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                        : s02CurrentFrac
                          ? 'border-sky-300 bg-white text-slate-900 hover:border-sky-500'
                          : 'border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    <span>{dec}</span>
                    {matched && <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    if (sceneIndex === 2) {
      return (
        <div
          className={`flex flex-col gap-5 rounded-2xl border p-4 sm:p-6 ${
            mode === 'next'
              ? 'border-emerald-300 bg-emerald-50/70'
              : 'border-cyan-200 bg-gradient-to-b from-cyan-50/80 to-teal-50/60'
          }`}
        >
          <p className="text-center font-display text-sm font-extrabold text-slate-800 sm:text-base">
            Tempatkan ³⁄₅ dan 0,6 pada garis bilangan!
          </p>

          {/* Interactive Number Line */}
          <div className="rounded-2xl border border-teal-200 bg-white px-5 py-8 shadow-xs">
            <div ref={trackRef} className="relative h-14 w-full touch-none select-none">
              <div className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-slate-300" />
              {Array.from({ length: 11 }, (_, k) => (
                <div
                  key={k}
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${k * 10}%` }}
                >
                  <div className="mx-auto h-3.5 w-0.5 bg-slate-500" />
                  <span className="mt-2 block text-[10px] font-bold text-slate-600">
                    {(k / 10).toString().replace('.', ',')}
                  </span>
                </div>
              ))}

              {/* Marker 3/5 */}
              <button
                type="button"
                disabled={mode === 'next'}
                onPointerDown={(e) => handleMarkerPointerDown(e, 'a')}
                onPointerMove={handleMarkerPointerMove}
                onPointerUp={handleMarkerPointerUp}
                onPointerCancel={handleMarkerPointerUp}
                style={{ left: `${posFrac * 10}%`, touchAction: 'none' }}
                aria-label="Penanda 3/5 pada garis bilangan"
                className="touch-none select-none absolute -top-4 -translate-x-1/2 cursor-grab rounded-xl border-2 border-violet-600 bg-violet-600 px-3 py-1.5 font-display text-xs font-extrabold text-white shadow-md active:cursor-grabbing"
              >
                ³⁄₅
              </button>

              {/* Marker 0,6 */}
              <button
                type="button"
                disabled={mode === 'next'}
                onPointerDown={(e) => handleMarkerPointerDown(e, 'b')}
                onPointerMove={handleMarkerPointerMove}
                onPointerUp={handleMarkerPointerUp}
                onPointerCancel={handleMarkerPointerUp}
                style={{ left: `${posDec * 10}%`, touchAction: 'none' }}
                aria-label="Penanda 0,6 pada garis bilangan"
                className="touch-none select-none absolute -bottom-4 -translate-x-1/2 cursor-grab rounded-xl border-2 border-teal-600 bg-teal-600 px-3 py-1.5 font-display text-xs font-extrabold text-white shadow-md active:cursor-grabbing"
              >
                0,6
              </button>
            </div>
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 rounded-2xl border border-slate-200 bg-white p-3 text-xs font-extrabold text-violet-900">
              <div className="flex items-center justify-between">
                <span>Posisi ³⁄₅</span>
                <span className="tabular-nums">
                  {(posFrac / 10).toFixed(1).replace('.', ',')}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                disabled={mode === 'next'}
                value={posFrac}
                onChange={(e) => {
                  setPosFrac(Number(e.target.value));
                  setFeedback(null);
                }}
                className="touch-none h-2 w-full accent-violet-600"
              />
            </label>

            <label className="flex flex-col gap-1.5 rounded-2xl border border-slate-200 bg-white p-3 text-xs font-extrabold text-teal-900">
              <div className="flex items-center justify-between">
                <span>Posisi 0,6</span>
                <span className="tabular-nums">
                  {(posDec / 10).toFixed(1).replace('.', ',')}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                disabled={mode === 'next'}
                value={posDec}
                onChange={(e) => {
                  setPosDec(Number(e.target.value));
                  setFeedback(null);
                }}
                className="touch-none h-2 w-full accent-teal-600"
              />
            </label>
          </div>
        </div>
      );
    }

    if (sceneIndex === 3) {
      return (
        <div
          className={`flex flex-col gap-4 rounded-2xl border p-4 sm:p-6 ${
            mode === 'next'
              ? 'border-emerald-300 bg-emerald-50/70'
              : 'border-cyan-200 bg-gradient-to-b from-cyan-50/80 to-teal-50/60'
          }`}
        >
          <p className="text-center font-display text-sm font-extrabold text-slate-800 sm:text-base">
            Amati perubahan representasi berikut!
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-teal-200 bg-white p-4 shadow-xs">
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
              {[1, 1, 1, 0].map((filled, idx) => (
                <span
                  key={idx}
                  className={`h-6 w-6 rounded ${
                    filled ? 'bg-teal-500' : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
            <span className="font-bold text-slate-400">→</span>
            <StackedFrac n={3} d={4} />
            <span className="font-bold text-slate-400">→</span>
            <span className="font-display text-2xl font-extrabold text-slate-900">0,75</span>
            <span className="font-bold text-slate-400">→</span>
            <div className="w-36">
              <VisualBarModel n={3} d={4} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-xs font-bold text-slate-700">
              <span>Apa yang berubah?</span>
              <select
                disabled={mode === 'next'}
                value={q1}
                onChange={(e) => {
                  play('click');
                  setQ1(e.target.value);
                  setFeedback(null);
                }}
                className="min-h-[46px] rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900 focus:border-teal-500 focus:outline-none"
              >
                <option value="">– pilih –</option>
                <option value="bentuk">Bentuk / cara menulis</option>
                <option value="nilai">Nilai kuantitas</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-bold text-slate-700">
              <span>Apa yang tetap?</span>
              <select
                disabled={mode === 'next'}
                value={q2}
                onChange={(e) => {
                  play('click');
                  setQ2(e.target.value);
                  setFeedback(null);
                }}
                className="min-h-[46px] rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900 focus:border-teal-500 focus:outline-none"
              >
                <option value="">– pilih –</option>
                <option value="bentuk">Bentuk / cara menulis</option>
                <option value="nilai">Nilai kuantitas</option>
              </select>
            </label>
          </div>
        </div>
      );
    }

    // S05
    return (
      <div
        className={`flex flex-col gap-3 rounded-2xl border p-4 sm:p-6 ${
          mode === 'next'
            ? 'border-emerald-300 bg-emerald-50/70'
            : 'border-cyan-200 bg-gradient-to-b from-cyan-50/80 to-teal-50/60'
        }`}
      >
        <p className="font-display text-sm font-extrabold text-slate-800 sm:text-base">
          Mari refleksikan pengalamanmu!
        </p>
        <textarea
          rows={3}
          disabled={mode === 'next'}
          value={r1}
          onChange={(e) => {
            setR1(e.target.value);
            setFeedback(null);
          }}
          placeholder="1. Bagaimana dua bentuk bilangan yang berbeda bisa menunjukkan nilai yang sama?"
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
        />
        <textarea
          rows={3}
          disabled={mode === 'next'}
          value={r2}
          onChange={(e) => {
            setR2(e.target.value);
            setFeedback(null);
          }}
          placeholder="2. Representasi mana yang paling membantumu memahami kuantitas? Mengapa?"
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
        />
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE 3 • MISI 1"
      missionTitle="Danau Cermin Kristal"
      missionSubtitle="Mengenali bahwa pecahan, desimal, dan model visual dapat merepresentasikan kuantitas yang sama."
      stageLabel={scene.tag}
      stageTip={scene.hint}
      stageFooter="💎 Kristal menyala saat jawabanmu benar · Gunakan sentuh layar"
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1} dari ${SCENES.length}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      sceneIcon={scene.icon}
      kicker={`SKOR SAAT INI: ${score} / 100`}
      title={finished ? 'Misi 1 Selesai!' : scene.title}
      description={
        finished
          ? 'Luar biasa! Danau kristal bersinar karena kamu.'
          : scene.ins
      }
      feedback={feedback}
      actionLabel={
        finished
          ? onNextMission
            ? 'Lanjut ke Misi 2: Aula Tiga Simbol'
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
      showBackToMapButton={finished}
      tinyNote="Kamu bisa mengubah jawaban sebelum memeriksa."
      stageContent={renderStage()}
      panelExtras={
        <div className="flex flex-col gap-3">
          {!finished && (
            <NpcDialogCard avatar="💎" speaker="Penjaga Danau" text={scene.npc} />
          )}
          <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-extrabold text-amber-900">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              Skor Misi
            </span>
            <span className="tabular-nums">{score} / 100</span>
          </div>
          <DidacticalGatePanel
            title="Didactical Gate – Representation Equivalence"
            items={GATE_ITEMS}
            passedIds={passed}
          />
        </div>
      }
    />
  );
}
