import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import { DidacticalGatePanel, NpcDialogCard, StackedFrac } from '../e3/FractionVisuals';
import {
  approxEq,
  AreaGridSvg,
  HintButtonPanel,
  NumberLineCompareSvg,
  PrismSvg,
} from './E06Visuals';
import { DragGhost, usePointerPlacement } from './usePointerPlacement';

interface E06M02MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
  onNextMission?: () => void;
}

const SCENES = [
  {
    id: 'E6-S06',
    tag: 'ENTER',
    speaker: 'Penjaga Labirin',
    avatar: '💎',
    icon: '🚪',
    title: 'Masuki Labirin Representasi',
    say: 'Selamat datang di Labirin Representasi! Di sini, setiap pintu hanya dapat dibuka dengan representasi yang tepat untuk tujuan tertentu.',
    sayDone: 'Kelima pintu terbuka. Satu nilai bisa dituliskan dengan banyak cara, dan tiap cara punya kegunaan.',
    ins: 'Kelima pintu menunjukkan bilangan yang sama, yaitu 3/4 atau 0,75. Pasangkan kegunaan yang paling cocok pada tiap pintu.',
    stageHint: 'Pasangkan kegunaan ke tiap pintu',
    gate: null,
  },
  {
    id: 'E6-S07',
    tag: 'CHOOSE',
    speaker: 'Penjaga Labirin',
    avatar: '💎',
    icon: '🧭',
    title: 'Pilih representasi yang berguna',
    say: 'Tidak semua pintu cocok untuk setiap tujuan. Pilih representasi yang paling membantu, lalu ceritakan alasanmu.',
    sayDone: 'Alasanmu jelas. Bentuk yang sama membuat selisih kecil sekalipun tetap terlihat.',
    ins: 'Pilih representasi untuk membandingkan ketiga bilangan, lalu pilih alasan yang menjelaskan pilihanmu.',
    stageHint: 'Pilih satu, lalu beri alasan',
    gate: 'choose',
  },
  {
    id: 'E6-S08',
    tag: 'TRANSLATE',
    speaker: 'Penjaga Labirin',
    avatar: '💎',
    icon: '🔄',
    title: 'Terjemahkan tanpa mengubah nilai',
    say: 'Mengganti bentuk tidak boleh mengubah nilai. Lengkapi tabel ini dengan bentuk yang setara.',
    sayDone: 'Nilainya tetap sama di setiap bentuk. Itulah arti setara.',
    ins: 'Lengkapi tabel konversi dengan bentuk yang setara. Baris pertama adalah contoh. Ketuk atau seret kartu ke kotak kosong.',
    stageHint: 'Lengkapi tabel konversi',
    gate: 'convert',
  },
  {
    id: 'E6-S09',
    tag: 'COMBINE',
    speaker: 'Penjaga Labirin',
    avatar: '💎',
    icon: '🧩',
    title: 'Gabungkan representasi',
    say: 'Satu representasi kadang belum cukup meyakinkan. Gabungkan beberapa, lalu tulis kesimpulannya.',
    sayDone: 'Beberapa representasi yang saling mendukung membuat penjelasanmu sulit dibantah.',
    ins: 'Pasang dua representasi atau lebih untuk menjelaskan mengapa 3/4 lebih besar daripada 0,68, lalu pilih kesimpulan yang paling kuat.',
    stageHint: 'Susun papan bukti',
    gate: 'combine',
  },
  {
    id: 'E6-S10',
    tag: 'REFLECT',
    speaker: 'Penjaga Labirin',
    avatar: '💎',
    icon: '🔷',
    title: 'Refleksi Misi 2',
    say: 'Kamu sudah melewati labirin. Sekarang ceritakan bagaimana representasi membantumu.',
    sayDone: 'Terima kasih sudah merefleksikannya. Prisma koordinasi kini milikmu.',
    ins: 'Jawab pertanyaan refleksi berikut. Tidak ada jawaban yang menghakimi; tuliskan yang benar-benar kamu pikirkan.',
    stageHint: 'Jawab tiga pertanyaan refleksi',
    gate: 'explain',
  },
] as const;

const GATE_ITEMS = [
  { id: 'choose', text: 'Memilih representasi sesuai tujuan' },
  { id: 'convert', text: 'Mengonversi bentuk tanpa mengubah nilai' },
  { id: 'combine', text: 'Menggabungkan representasi menjadi bukti' },
  { id: 'explain', text: 'Merefleksikan koordinasi representasi' },
] as const;

const DOORS = [
  {
    id: 'pecahan',
    name: 'Pecahan',
    badge: '3/4',
    fn: 'f1',
    clue: 'Penyebut menunjukkan berapa bagian sama besar yang dibuat dari satu keseluruhan.',
  },
  {
    id: 'desimal',
    name: 'Desimal',
    badge: '0,75',
    fn: 'f2',
    clue: 'Angka di belakang koma punya nilai tempat: persepuluhan, perseratusan, dan seterusnya.',
  },
  {
    id: 'visual',
    name: 'Visual (model area)',
    badge: '▦',
    fn: 'f3',
    clue: 'Bagian yang diarsir bisa langsung dilihat besarnya dibanding seluruh kotak.',
  },
  {
    id: 'garis',
    name: 'Garis bilangan',
    badge: '↔',
    fn: 'f4',
    clue: 'Titik di garis menunjukkan mana yang lebih kiri atau kanan, jadi mana yang lebih kecil atau besar.',
  },
  {
    id: 'simbol',
    name: 'Simbol',
    badge: '< = >',
    fn: 'f5',
    clue: 'Tanda <, =, dan > menuliskan hubungan dua nilai dengan sangat singkat.',
  },
] as const;

const FUNCS = [
  { id: 'f4', t: 'Melihat letak dan urutan nilai' },
  { id: 'f2', t: 'Membandingkan dan menghitung menurut nilai tempat' },
  { id: 'f5', t: 'Menuliskan hubungan antarnilai secara ringkas (<, =, >)' },
  { id: 'f1', t: 'Menyatakan bagian dari keseluruhan yang dibagi sama besar' },
  { id: 'f3', t: 'Melihat besar bagian secara langsung' },
] as const;

const REPS = [
  { id: 'A', t: 'Ubah semua ke desimal', why: 'r1', fb: '' },
  {
    id: 'B',
    t: 'Ubah semua ke pecahan',
    why: 'r2',
    fb: 'Cara ini bisa berhasil: 3/4 = 75/100, 7/10 = 70/100, dan 0,68 = 68/100. Tetapi kamu harus mencari penyebut yang sama dulu untuk tiga bilangan. Adakah bentuk yang bisa langsung dibandingkan tanpa langkah itu?',
  },
  {
    id: 'C',
    t: 'Gunakan garis bilangan',
    why: 'r3',
    fb: 'Garis bilangan menunjukkan urutan. Tetapi 0,68; 0,70; dan 0,75 sangat berdekatan, sehingga sulit dibedakan hanya dengan melihat letaknya. Bentuk apa yang menjaga ketelitian?',
  },
  {
    id: 'D',
    t: 'Gunakan model visual (area)',
    why: 'r4',
    fb: 'Model area menunjukkan besar bagian. Tetapi 68, 70, dan 75 petak dari 100 hanya berselisih sedikit, sehingga mudah keliru bila hanya dilihat. Bentuk apa yang menjaga ketelitian?',
  },
] as const;

const REASONS = [
  { id: 'r1', t: 'Semua bilangan jadi berbentuk sama, sehingga bisa dibandingkan lewat nilai tempatnya.' },
  { id: 'r2', t: 'Pecahan bisa disamakan penyebutnya, lalu pembilangnya dibandingkan.' },
  { id: 'r3', t: 'Letak titik pada garis langsung menunjukkan mana yang lebih besar.' },
  { id: 'r4', t: 'Bagian yang diarsir bisa dilihat langsung besarnya.' },
  { id: 'r5', t: 'Aku belum yakin, jadi aku memilih saja.' },
] as const;

const TILES = [
  { id: 'b', t: '0,07', type: 'd', v: 0.07 },
  { id: 'e', t: '68/100', type: 'f', v: 0.68 },
  { id: 'a', t: '0,7', type: 'd', v: 0.7 },
  { id: 'f', t: '6/8', type: 'f', v: 0.75 },
  { id: 'c', t: '7,10', type: 'd', v: 7.1 },
  { id: 'h', t: '17/25', type: 'f', v: 0.68 },
  { id: 'g', t: '68/10', type: 'f', v: 6.8 },
  { id: 'd', t: '0,70', type: 'd', v: 0.7 },
] as const;

const SLOTS8 = {
  x1: { type: 'd', target: 0.7, col: 'Desimal' },
  x2: { type: 'f', target: 0.68, col: 'Pecahan' },
} as const;

const MSG8: Record<string, string> = {
  b: '0,07 berarti 7 per 100. Pecahan 7/10 berarti 7 per 10, jadi desimalnya hanya punya satu angka di belakang koma.',
  c: '7,10 dibaca tujuh koma sepuluh, lebih dari 7. Pecahan 7/10 kurang dari 1.',
  f: '6/8 sama dengan 0,75, bukan 0,68. Dua angka di belakang koma berarti perseratusan.',
  g: '68/10 sama dengan 6,8, lebih dari 1. Bilangan 0,68 berarti 68 per 100.',
};

const REPS9 = [
  { id: 'area', t: 'Model area', valid: true },
  { id: 'garis', t: 'Garis bilangan', valid: true },
  { id: 'simbol', t: 'Simbol', valid: true },
  { id: 'angka', t: 'Angka saja: 3, 4, dan 68', valid: false },
] as const;

const JUST = [
  { id: 'j1', lv: 1, t: '3/4 lebih besar karena 0,75 lebih besar daripada 0,68.' },
  { id: 'j0', lv: 0, t: '0,68 lebih besar karena 68 lebih besar daripada 3 dan 4.' },
  {
    id: 'j2',
    lv: 2,
    t: '3/4 sama dengan 0,75. Representasi yang kupasang menunjukkan 0,75 lebih banyak (lebih ke kanan) daripada 0,68. Jadi 3/4 > 0,68.',
  },
] as const;

const Q1 = {
  p: 'Kapan kamu perlu mengubah representasi?',
  o: [
    {
      id: 'a',
      lv: 2,
      t: 'Saat bentuk yang sekarang menyulitkan tujuanku, misalnya membandingkan pecahan berpenyebut berbeda jadi lebih mudah setelah diubah ke desimal.',
    },
    { id: 'b', lv: 1, t: 'Kalau soalnya menyuruh mengubah.' },
    { id: 'c', lv: 0, t: 'Tidak perlu. Satu bentuk saja sudah cukup untuk semua soal.' },
  ],
} as const;

const Q2 = {
  p: 'Apa manfaat menggunakan lebih dari satu representasi?',
  o: [
    {
      id: 'a',
      lv: 2,
      t: 'Satu representasi bisa mengecek yang lain, dan tiap representasi menunjukkan sisi nilai yang berbeda (besar, letak, hubungan).',
    },
    { id: 'b', lv: 1, t: 'Supaya soalnya jadi lebih mudah dipahami.' },
    { id: 'c', lv: 0, t: 'Tidak ada manfaatnya, hanya menambah pekerjaan.' },
  ],
} as const;

const KW = [
  'sama',
  'setara',
  'nilai',
  'cek',
  'periksa',
  'model',
  'garis',
  'desimal',
  'pecahan',
  'petak',
  'bandingkan',
  'gambar',
  'ubah',
  'kembali',
  'bagian',
  'hasil',
];

function q3Level(t: string): 0 | 1 | 2 {
  const s = t.toLowerCase();
  const kw = KW.filter((k) => s.includes(k)).length;
  if (s.trim().length >= 40 && kw >= 3) return 2;
  if (s.trim().length >= 15 && kw >= 1) return 1;
  return 0;
}

export function E06M02Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
  onNextMission,
}: E06M02MissionProps) {
  const { play } = useGameAudio();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [hintCount, setHintCount] = useState(0);
  const [hintText, setHintText] = useState<string | null>(null);
  const [passed, setPassed] = useState<Set<string>>(() => new Set());
  const [mode, setMode] = useState<'check' | 'next'>('check');
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // S06
  const [s06Place, setS06Place] = useState<Record<string, string>>({});
  const [s06Status, setS06Status] = useState<Record<string, 'ok' | 'bad'>>({});

  // S07
  const [s07Choice, setS07Choice] = useState<string | null>(null);
  const [s07Reason, setS07Reason] = useState<string | null>(null);

  // S08
  const [s08Place, setS08Place] = useState<Record<string, string>>({});
  const [s08Status, setS08Status] = useState<Record<string, 'ok' | 'bad'>>({});
  const [s08Assist, setS08Assist] = useState(false);

  // S09
  const [s09Picked, setS09Picked] = useState<Set<string>>(() => new Set());
  const [s09Just, setS09Just] = useState<string | null>(null);

  // S10
  const [s10Q1, setS10Q1] = useState('');
  const [s10Q2, setS10Q2] = useState('');
  const [s10Q3, setS10Q3] = useState('');
  const [s10Tries, setS10Tries] = useState(0);
  const [reflLevelLabel, setReflLevelLabel] = useState('-');

  const scene = SCENES[sceneIndex];
  const isLocked = mode === 'next' || finished;

  const p06 = usePointerPlacement({
    locked: isLocked || scene.id !== 'E6-S06',
    place: s06Place,
    onPlace: (slot, itemId) => {
      play('snap');
      setS06Place((prev) => {
        const next: Record<string, string> = {};
        Object.entries(prev).forEach(([k, v]) => {
          if (v !== itemId) next[k] = v;
        });
        next[slot] = itemId;
        return next;
      });
      setS06Status({});
      setFeedback(null);
    },
    onUnplace: (itemId) => {
      play('click');
      setS06Place((prev) => {
        const next: Record<string, string> = {};
        Object.entries(prev).forEach(([k, v]) => {
          if (v !== itemId) next[k] = v;
        });
        return next;
      });
      setS06Status({});
    },
    onSelectChange: () => play('click'),
  });

  const p08 = usePointerPlacement({
    locked: isLocked || scene.id !== 'E6-S08',
    place: s08Place,
    onPlace: (slot, itemId) => {
      play('snap');
      setS08Place((prev) => {
        const next: Record<string, string> = {};
        Object.entries(prev).forEach(([k, v]) => {
          if (v !== itemId) next[k] = v;
        });
        next[slot] = itemId;
        return next;
      });
      setS08Status({});
      setFeedback(null);
    },
    onUnplace: (itemId) => {
      play('click');
      setS08Place((prev) => {
        const next: Record<string, string> = {};
        Object.entries(prev).forEach(([k, v]) => {
          if (v !== itemId) next[k] = v;
        });
        return next;
      });
      setS08Status({});
    },
    onSelectChange: () => play('click'),
  });

  const getSceneHint = (level: number): string => {
    if (scene.id === 'E6-S06') {
      if (level < 2) {
        return 'Perhatikan setiap pintu. Untuk tujuan apa masing-masing representasi biasanya digunakan?';
      }
      const d = DOORS.find((x) => s06Place[x.id] !== x.fn);
      return d ? `Pintu ${d.name}: ${d.clue}` : 'Cek lagi tiap pasangan satu per satu.';
    }
    if (scene.id === 'E6-S07') {
      if (level < 2) {
        return 'Representasi mana yang membuat nilai-nilai itu paling mudah dibandingkan? Mengapa?';
      }
      return 'Ketiga bilangan punya bentuk berbeda: dua pecahan dengan penyebut berbeda dan satu desimal. Bentuk apa yang membuat ketiganya bisa dibandingkan angka demi angka?';
    }
    if (scene.id === 'E6-S08') {
      if (!s08Assist) setS08Assist(true);
      if (level < 2) {
        return 'Ingat: 3/4 = 0,75. Lihat baris contoh: berapa petak yang diarsir? Gunakan cara yang sama untuk baris lain. Alat Cek dengan model area sudah dibuka.';
      }
      const t1 = s08Place.x1 ? TILES.find((x) => x.id === s08Place.x1) : null;
      if (!t1 || !approxEq(t1.v, 0.7)) {
        return '7/10 berarti 7 dari 10 bagian sama, yaitu 7 kolom dari 10 kolom pada model. Berapa petak dari 100 yang diarsir? Tulis sebagai desimal.';
      }
      return '0,68 berarti 68 perseratus. Tulis sebagai pecahan dengan penyebut 100, atau sederhanakan.';
    }
    if (scene.id === 'E6-S09') {
      if (level < 2) {
        return 'Coba gunakan dua representasi berbeda dan jelaskan bagaimana keduanya saling mendukung.';
      }
      return 'Model area menunjukkan 75 petak dibanding 68 petak. Garis bilangan menunjukkan 0,75 di kanan 0,68. Dua hal itu mengatakan hal yang sama.';
    }
    if (level < 2) {
      return 'Pikirkan, kapan kamu merasa lebih mudah memahami masalah: dengan gambar, desimal, atau pecahan?';
    }
    return 'Ingat saat membandingkan 3/4, 0,68, dan 7/10. Bentuk mana yang paling membantu, dan bagaimana kamu mengecek bahwa nilainya tidak berubah?';
  };

  const handleAskHint = () => {
    const nextHint = hintCount + 1;
    setHintCount(nextHint);
    setHintText(getSceneHint(Math.min(nextHint, 2)));
  };

  const recordFail = (
    msg: string,
    selected: string[],
    fields: Array<{ label: string; value: string }> = [],
    countWrong = true,
  ) => {
    if (countWrong) {
      const nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
      const extraHint = nextWrong >= 2 ? ` Petunjuk: ${getSceneHint(nextWrong >= 3 ? 2 : 1)}` : '';
      if (nextWrong >= 2) {
        setHintText(getSceneHint(nextWrong >= 3 ? 2 : 1));
      }
      play('wrong');
      setFeedback({ message: msg + extraHint, isSuccess: false });
      onRecordWrong({
        step: `${scene.id} · ${scene.title}`,
        prompt: scene.say,
        outcome: 'salah',
        feedback: msg,
        answer: { selected, fields },
      });
    } else {
      play('hint');
      setFeedback({ message: msg, isSuccess: false });
    }
  };

  const passScene = (msg: string, customPts?: number) => {
    const pts =
      customPts ?? Math.max(8, 20 - 4 * wrongCount - 2 * Math.min(hintCount, 2));
    const nextScore = Math.min(100, score + pts);
    setScore(nextScore);
    if (scene.gate) {
      setPassed((prev) => new Set(prev).add(scene.gate!));
    }
    setMode('next');
    play(sceneIndex === SCENES.length - 1 ? 'complete' : 'correct');
    setFeedback({ message: `${msg} (+${pts} poin)`, isSuccess: true });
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
        setWrongCount(0);
        setHintCount(0);
        setHintText(null);
        setMode('check');
        setFeedback(null);
      } else {
        setFinished(true);
        onComplete(
          score,
          `Labirin Representasi selesai dengan skor ${score}/100 (Refleksi: ${reflLevelLabel}). Siswa mengenali fungsi 5 representasi, membandingkan pecahan dan desimal dengan desimalisasi, melengkapi tabel konversi setara, serta menggabungkan minimal 2 representasi sebagai bukti.`,
          [
            'Mengenali fungsi pecahan, desimal, model area, garis bilangan, dan simbol',
            'Memilih representasi paling tepat untuk membandingkan 3/4, 0,68, dan 7/10',
            'Menerjemahkan dan menggabungkan representasi tanpa mengubah nilai',
          ],
        );
      }
      return;
    }

    if (scene.id === 'E6-S06') {
      const n = Object.keys(s06Place).length;
      if (n < 5) {
        recordFail(
          n > 0
            ? 'Masih ada pintu tanpa kegunaan. Pasangkan kelimanya, lalu periksa.'
            : 'Ketuk atau seret kartu kegunaan ke pintu yang cocok.',
          Object.values(s06Place),
          [],
          false,
        );
        return;
      }
      const nextStatus: Record<string, 'ok' | 'bad'> = {};
      let ok = 0;
      DOORS.forEach((d) => {
        const g = s06Place[d.id] === d.fn;
        nextStatus[d.id] = g ? 'ok' : 'bad';
        if (g) ok++;
      });
      setS06Status(nextStatus);
      if (ok === 5) {
        passScene(
          'Kelima pintu terbuka! Pecahan menyatakan bagian, desimal memakai nilai tempat, model area menunjukkan besar bagian, garis bilangan menunjukkan letak dan urutan, simbol menuliskan hubungan. Misi ini melatihmu memilih dan menghubungkannya.',
        );
        return;
      }
      recordFail(
        ok >= 3
          ? `${ok} dari 5 pintu sudah cocok. Kamu sudah mengenal sebagian fungsi representasi. Pintu bertanda ✕ perlu ditinjau lagi.`
          : `${ok} dari 5 pintu yang cocok. Tidak apa-apa, tiap representasi punya kekuatan masing-masing. Baca ciri tiap pintu, lalu coba lagi.`,
        DOORS.map((d) => `${d.id}:${s06Place[d.id]}`),
      );
      return;
    }

    if (scene.id === 'E6-S07') {
      if (!s07Choice) {
        recordFail('Pilih salah satu dari A sampai D, lalu pilih alasannya.', [], [], false);
        return;
      }
      if (!s07Reason) {
        recordFail('Pilih alasan yang paling menjelaskan pilihanmu.', [s07Choice], [], false);
        return;
      }
      const rep = REPS.find((r) => r.id === s07Choice)!;
      if (s07Reason === 'r5') {
        recordFail(
          'Tidak apa-apa belum yakin. Coba lihat dulu: apa yang membuat 3/4, 0,68, dan 7/10 sulit dibandingkan langsung? Pilih representasi yang menghilangkan kesulitan itu, lalu cari alasannya.',
          [s07Choice, s07Reason],
          [],
          false,
        );
        return;
      }
      if (rep.id === 'A' && s07Reason === 'r1') {
        passScene(
          'Pilihan dan alasanmu tepat! Dalam desimal: 3/4 = 0,75; 7/10 = 0,70; dan 0,68. Dengan nilai tempat yang sama, urutannya terbaca: 0,68 < 0,70 < 0,75.',
        );
        return;
      }
      if (rep.id === 'A') {
        recordFail(
          'Pilihan tepat, alasan belum cocok. Mengubah semua ke desimal memang membantu. Tetapi alasan yang kamu pilih belum menjelaskan mengapa. Apa yang menjadi sama setelah semuanya berbentuk desimal?',
          [s07Choice, s07Reason],
        );
        return;
      }
      if (s07Reason === rep.why) {
        recordFail(`Bisa dipakai, tetapi ada yang lebih efisien. ${rep.fb}`, [
          s07Choice,
          s07Reason,
        ]);
        return;
      }
      recordFail(
        'Pilihan dan alasan belum cocok. Alasan yang kamu pilih menjelaskan representasi yang berbeda. Pilih alasan yang sesuai dengan pilihanmu.',
        [s07Choice, s07Reason],
      );
      return;
    }

    if (scene.id === 'E6-S08') {
      const n = Object.keys(s08Place).length;
      if (n < 2) {
        recordFail(
          n > 0
            ? 'Masih ada kotak yang kosong. Isi keduanya, lalu periksa.'
            : 'Ketuk atau seret kartu bentuk ke kotak kosong pada tabel.',
          Object.values(s08Place),
          [],
          false,
        );
        return;
      }
      const nextStatus: Record<string, 'ok' | 'bad'> = {};
      const msgs: string[] = [];
      let ok = 0;
      (['x1', 'x2'] as const).forEach((k) => {
        const sl = SLOTS8[k];
        const t = TILES.find((x) => x.id === s08Place[k])!;
        let good = false;
        if (t.type !== sl.type) {
          msgs.push(`Kolom ${sl.col} meminta bentuk ${sl.type === 'd' ? 'desimal' : 'pecahan'}.`);
        } else if (approxEq(t.v, sl.target)) {
          good = true;
        } else {
          msgs.push(MSG8[t.id] || 'Nilainya belum setara dengan yang ada di baris itu.');
        }
        nextStatus[k] = good ? 'ok' : 'bad';
        if (good) ok++;
      });
      setS08Status(nextStatus);
      if (ok === 2) {
        const t2 = TILES.find((x) => x.id === s08Place.x2)!;
        const simple =
          t2.id === 'h'
            ? ' Kamu memilih 17/25, bentuk paling sederhana dari 68/100.'
            : ' Bentuk 68/100 juga bisa disederhanakan menjadi 17/25.';
        passScene(
          `Konversi tepat dan konsisten! 7/10 = 0,70 (70 petak dari 100) dan 0,68 = 68/100 (68 petak dari 100). Nilainya tetap sama di tiap bentuk.${simple}`,
        );
        return;
      }
      recordFail(
        `${msgs.join(' ')} Bandingkan dengan model area di barisnya, lalu coba lagi.`,
        [s08Place.x1 || '-', s08Place.x2 || '-'],
      );
      return;
    }

    if (scene.id === 'E6-S09') {
      const valid = REPS9.filter((r) => r.valid && s09Picked.has(r.id)).map((r) => r.id);
      if (s09Picked.size === 0) {
        recordFail(
          'Pilih minimal dua representasi dari daftar di bawah papan.',
          [],
          [],
          false,
        );
        return;
      }
      if (s09Picked.has('angka')) {
        recordFail(
          'Kartu "Angka saja" belum membantu. Membandingkan 3, 4, dan 68 secara terpisah tidak menunjukkan besar nilai. Lepaskan kartu itu dan pakai representasi yang memperlihatkan besar atau letak nilai.',
          Array.from(s09Picked),
        );
        return;
      }
      if (valid.length < 2) {
        recordFail(
          'Baru satu representasi. Satu representasi bisa menunjukkan, tetapi dua yang saling mendukung lebih meyakinkan. Tambahkan satu lagi.',
          Array.from(s09Picked),
        );
        return;
      }
      if (!s09Just) {
        recordFail(
          'Pilih kalimat yang paling kuat untuk menjelaskan hasil perbandinganmu.',
          valid,
          [],
          false,
        );
        return;
      }
      const j = JUST.find((x) => x.id === s09Just)!;
      if (j.lv === 0) {
        recordFail(
          'Kesimpulan belum tepat. Angka 68 bukan 68 satuan, tetapi 68 perseratus, jadi nilainya kurang dari 1. Lihat lagi representasi di papan: mana yang lebih ke kanan atau lebih banyak petaknya?',
          [...valid, s09Just],
        );
        return;
      }
      const base = j.lv === 2 ? 20 : 15;
      const pts = Math.max(8, base - 2 * wrongCount - 2 * Math.min(hintCount, 2));
      passScene(
        j.lv === 2
          ? `Penjelasan yang kuat! Kamu memakai ${valid.length} representasi yang saling mendukung dan menyebut apa yang terlihat pada keduanya. Itulah koordinasi representasi.`
          : 'Kesimpulanmu benar. Untuk memperkuatnya, sebutkan juga apa yang terlihat pada representasi yang kamu pasang, misalnya petak yang lebih banyak atau titik yang lebih ke kanan.',
        pts,
      );
      return;
    }

    // E6-S10
    if (!s10Q1 || !s10Q2 || s10Q3.trim().length < 10) {
      recordFail(
        'Pilih satu jawaban untuk pertanyaan 1 dan 2, lalu tulis beberapa kata untuk pertanyaan 3.',
        [],
        [],
        false,
      );
      return;
    }
    const l1 = Q1.o.find((o) => o.id === s10Q1)?.lv ?? 0;
    const l2 = Q2.o.find((o) => o.id === s10Q2)?.lv ?? 0;
    const l3 = q3Level(s10Q3);
    const sum = l1 + l2 + l3;
    const level: 0 | 1 | 2 = sum >= 5 ? 2 : sum >= 3 ? 1 : 0;
    if (level === 0 && s10Tries === 0) {
      setS10Tries(1);
      recordFail(
        'Coba tuliskan dengan kata-katamu sendiri: kapan kamu merasa lebih mudah memahami masalah, dengan gambar, desimal, atau pecahan? Sebut satu contoh dari misi ini. Kamu boleh mengubah jawaban.',
        [s10Q1, s10Q2],
        [{ label: 'Refleksi', value: s10Q3.trim() }],
        false,
      );
      return;
    }
    setReflLevelLabel(['umum', 'singkat', 'lengkap'][level]);
    const pts = { 2: 20, 1: 15, 0: 10 }[level];
    const msgs = [
      'Refleksi tercatat. Terima kasih sudah mencoba merumuskannya. Di misi berikutnya, coba sebut satu contoh nyata dari representasi yang kamu pakai.',
      'Refleksi yang baik! Kamu sudah menangkap satu aspek penting. Lain kali, tambahkan bagaimana kamu mengecek bahwa nilainya tetap sama.',
      'Refleksi lengkap dan bermakna! Kamu menjelaskan kapan perlu berganti representasi, apa manfaat banyak representasi, dan bagaimana mengecek kesetaraannya. Itu inti koordinasi representasi.',
    ];
    passScene(msgs[level], pts);
  };

  const handleRestart = () => {
    setSceneIndex(0);
    setScore(0);
    setWrongCount(0);
    setHintCount(0);
    setHintText(null);
    setPassed(new Set());
    setMode('check');
    setFinished(false);
    setFeedback(null);
    setS06Place({});
    setS06Status({});
    setS07Choice(null);
    setS07Reason(null);
    setS08Place({});
    setS08Status({});
    setS08Assist(false);
    setS09Picked(new Set());
    setS09Just(null);
    setS10Q1('');
    setS10Q2('');
    setS10Q3('');
    setS10Tries(0);
    setReflLevelLabel('-');
  };

  const litPrism = mode === 'next' ? sceneIndex + 1 : sceneIndex;

  const renderStage = () => {
    if (finished) {
      const stars = score >= 85 ? 3 : score >= 65 ? 2 : 1;
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50 via-white to-teal-50 p-6 text-center">
          <PrismSvg lit={5} size={110} />
          <h3 className="font-display text-2xl font-extrabold text-slate-900">
            Misi 2 Tuntas · Coordination Prism Didapat!
          </h3>
          <div className="text-2xl tracking-wider text-amber-500" aria-label={`${stars} dari 3 bintang`}>
            {'★'.repeat(stars)}
            <span className="text-slate-300">{'★'.repeat(3 - stars)}</span>
          </div>
          <p className="max-w-lg text-sm leading-relaxed text-slate-700">
            Kamu memilih, menerjemahkan, dan menggabungkan representasi dengan konsisten. Itu inti
            mengoordinasikan representasi.
          </p>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-sky-300 bg-white px-5 py-2.5 text-base font-extrabold text-sky-900 shadow-xs">
            <Sparkles className="h-4 w-4 text-sky-600" aria-hidden="true" />
            <span>Skor: {score} / 100 · Refleksi: {reflLevelLabel}</span>
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S06') {
      const placed = Object.values(s06Place);
      const pool = FUNCS.filter((f) => !placed.includes(f.id));
      return (
        <div className="flex flex-col gap-4">
          <DragGhost dragItem={p06.dragItem} />
          <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">
            Pintu representasi · nilai yang sama: <StackedFrac n={3} d={4} size="sm" /> = 0,75
          </p>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {DOORS.map((d) => {
              const fn = s06Place[d.id] ? FUNCS.find((x) => x.id === s06Place[d.id]) : null;
              const stt = s06Status[d.id];
              const isHover = p06.hoverSlot === d.id;
              return (
                <div
                  key={d.id}
                  className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-slate-50/80 p-3"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-white font-display text-sm font-extrabold text-sky-900">
                      {d.badge}
                    </span>
                    <span className="text-sm font-extrabold text-slate-900">{d.name}</span>
                  </div>

                  <button
                    type="button"
                    data-drop-slot={d.id}
                    disabled={isLocked}
                    onPointerDown={(e) => {
                      if (fn) p06.startItemPointer(fn.id, fn.t, e, d.id);
                    }}
                    onClick={() => p06.handleSlotTap(d.id)}
                    className={`min-h-[54px] touch-none select-none rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition-all ${
                      stt === 'ok'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                        : stt === 'bad'
                          ? 'border-rose-400 bg-rose-50 text-rose-900'
                          : isHover
                            ? 'border-sky-500 bg-sky-100 ring-2 ring-sky-300'
                            : fn
                              ? 'border-sky-400 bg-white text-slate-900 shadow-xs'
                              : p06.selectedItem
                                ? 'border-dashed border-sky-400 bg-sky-50/70 text-sky-800'
                                : 'border-dashed border-slate-300 bg-white text-slate-500'
                    }`}
                  >
                    {fn
                      ? `${fn.t}${stt === 'ok' ? ' ✓' : stt === 'bad' ? ' ✕' : ''}`
                      : 'Letakkan kegunaan'}
                  </button>
                </div>
              );
            })}
          </div>

          <div
            data-drop-pool="true"
            className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-3"
          >
            <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">
              Kartu kegunaan
            </p>
            {pool.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {pool.map((f) => {
                  const isSel = p06.selectedItem === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      disabled={isLocked}
                      onPointerDown={(e) => p06.startItemPointer(f.id, f.t, e)}
                      onClick={() => p06.handleItemTap(f.id)}
                      className={`min-h-[44px] touch-none select-none rounded-xl border-2 px-3.5 py-2 text-left text-xs font-bold transition-all ${
                        isSel
                          ? 'border-sky-600 bg-sky-600 text-white'
                          : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-sky-400'
                      }`}
                    >
                      {f.t}
                    </button>
                  );
                })}
              </div>
            ) : (
              <span className="text-xs font-medium text-slate-500">
                Semua kartu sudah dipasang. Ketuk sebuah pintu untuk melepas kartunya.
              </span>
            )}
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S07') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-sky-200 bg-sky-50/80 p-4 text-center">
            <p className="text-sm font-bold text-slate-800">
              Manakah representasi yang paling tepat untuk <strong>membandingkan</strong> bilangan
              berikut?
            </p>
            <div className="mt-3 flex items-center justify-center gap-4 text-xl font-extrabold text-slate-900 sm:gap-6 sm:text-2xl">
              <span className="rounded-xl border border-sky-200 bg-white px-4 py-2">
                <StackedFrac n={3} d={4} size="md" />
              </span>
              <span className="rounded-xl border border-sky-200 bg-white px-4 py-2">0,68</span>
              <span className="rounded-xl border border-sky-200 bg-white px-4 py-2">
                <StackedFrac n={7} d={10} size="md" />
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {REPS.map((r) => {
              const on = s07Choice === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => {
                    play('click');
                    setS07Choice(r.id);
                    setFeedback(null);
                  }}
                  className={`flex min-h-[50px] items-center gap-3 rounded-2xl border-2 px-3.5 py-2.5 text-left text-sm font-bold transition-all ${
                    isLocked && on
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                      : on
                        ? 'border-sky-500 bg-sky-50 text-sky-950'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300'
                  }`}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-xs font-extrabold text-white">
                    {r.id}
                  </span>
                  <span>{r.t}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">
              Mengapa kamu memilih itu?
            </p>
            {REASONS.map((r) => (
              <button
                key={r.id}
                type="button"
                disabled={isLocked}
                onClick={() => {
                  play('click');
                  setS07Reason(r.id);
                  setFeedback(null);
                }}
                className={`min-h-[46px] rounded-2xl border-2 px-4 py-2 text-left text-xs font-bold transition-all sm:text-sm ${
                  s07Reason === r.id
                    ? 'border-sky-500 bg-sky-50 text-sky-950'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300'
                }`}
              >
                {r.t}
              </button>
            ))}
          </div>

          {isLocked && (
            <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-3 text-sm font-extrabold text-emerald-950">
              <span>0,68</span>
              <span>&lt;</span>
              <span>
                0,70 = <StackedFrac n={7} d={10} size="sm" />
              </span>
              <span>&lt;</span>
              <span>
                0,75 = <StackedFrac n={3} d={4} size="sm" />
              </span>
            </div>
          )}
        </div>
      );
    }

    if (scene.id === 'E6-S08') {
      const placed = Object.values(s08Place);
      const pool = TILES.filter((t) => !placed.includes(t.id));

      const renderSlot = (slotKey: 'x1' | 'x2') => {
        const t = s08Place[slotKey] ? TILES.find((x) => x.id === s08Place[slotKey]) : null;
        const stt = s08Status[slotKey];
        const isHover = p08.hoverSlot === slotKey;
        return (
          <button
            type="button"
            data-drop-slot={slotKey}
            disabled={isLocked}
            onPointerDown={(e) => {
              if (t) p08.startItemPointer(t.id, t.t, e, slotKey);
            }}
            onClick={() => p08.handleSlotTap(slotKey)}
            className={`min-h-[48px] min-w-[92px] touch-none select-none rounded-xl border-2 px-3 py-1.5 font-display text-sm font-extrabold transition-all ${
              stt === 'ok'
                ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                : stt === 'bad'
                  ? 'border-rose-400 bg-rose-50 text-rose-900'
                  : isHover
                    ? 'border-sky-500 bg-sky-100 ring-2 ring-sky-300'
                    : t
                      ? 'border-sky-400 bg-white text-slate-900'
                      : p08.selectedItem
                        ? 'border-dashed border-sky-400 bg-sky-50 text-sky-800'
                        : 'border-dashed border-slate-300 bg-slate-50 text-slate-500'
            }`}
          >
            {t ? `${t.t}${stt === 'ok' ? ' ✓' : stt === 'bad' ? ' ✕' : ''}` : '…'}
          </button>
        );
      };

      return (
        <div className="flex flex-col gap-4">
          <DragGhost dragItem={p08.dragItem} />
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full border-collapse text-center text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-extrabold text-slate-600 uppercase">
                  <th className="px-3 py-2.5">Pecahan</th>
                  <th className="px-3 py-2.5">Desimal</th>
                  <th className="px-3 py-2.5">Bentuk visual (area)</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-100 bg-slate-50/40">
                  <td className="px-3 py-2.5">
                    <StackedFrac n={3} d={4} size="md" />
                  </td>
                  <td className="px-3 py-2.5 font-extrabold text-slate-900">0,75</td>
                  <td className="flex justify-center px-3 py-2">
                    <AreaGridSvg n={75} label="Contoh 3/4" sizeClass="h-16 w-16" />
                  </td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="px-3 py-2.5">
                    <StackedFrac n={7} d={10} size="md" />
                  </td>
                  <td className="px-3 py-2.5">{renderSlot('x1')}</td>
                  <td className="flex justify-center px-3 py-2">
                    <AreaGridSvg n={70} label="Model 7/10" sizeClass="h-16 w-16" />
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5">{renderSlot('x2')}</td>
                  <td className="px-3 py-2.5 font-extrabold text-slate-900">0,68</td>
                  <td className="flex justify-center px-3 py-2">
                    <AreaGridSvg n={68} label="Model 0,68" sizeClass="h-16 w-16" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="text-xs font-medium text-slate-500">
            Baris pertama adalah contoh: 3/4 = 0,75 = 75 dari 100 petak.
          </p>

          <div
            data-drop-pool="true"
            className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-3"
          >
            <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">
              Kartu bentuk
            </p>
            <div className="flex flex-wrap gap-2">
              {pool.map((t) => {
                const isSel = p08.selectedItem === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={isLocked}
                    onPointerDown={(e) => p08.startItemPointer(t.id, t.t, e)}
                    onClick={() => p08.handleItemTap(t.id)}
                    className={`min-h-[44px] touch-none select-none rounded-xl border-2 px-4 py-2 font-display text-sm font-extrabold transition-all ${
                      isSel
                        ? 'border-sky-600 bg-sky-600 text-white'
                        : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-sky-400'
                    }`}
                  >
                    {t.t}
                  </button>
                );
              })}
            </div>
          </div>

          {s08Assist && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/75 p-3">
              <p className="mb-2 text-xs font-extrabold text-amber-900 uppercase">
                Cek dengan model area
              </p>
              {(['x1', 'x2'] as const).some((k) => s08Place[k]) ? (
                <div className="flex flex-col gap-2.5">
                  {(['x1', 'x2'] as const)
                    .filter((k) => s08Place[k])
                    .map((k) => {
                      const t = TILES.find((x) => x.id === s08Place[k])!;
                      const tg = SLOTS8[k].target;
                      const same = approxEq(t.v, tg);
                      const petakLabel =
                        t.v > 1
                          ? 'lebih dari 1 keseluruhan (tidak muat di model)'
                          : `${Math.round(t.v * 100)} dari 100 petak`;
                      return (
                        <div key={k} className="flex items-center gap-3 rounded-xl bg-white p-2.5 text-xs">
                          <AreaGridSvg n={Math.min(1, t.v) * 100} sizeClass="h-14 w-14 shrink-0" />
                          <div>
                            <p className="font-extrabold text-slate-900">
                              {t.t} = {petakLabel}
                            </p>
                            <p className="text-slate-600">
                              Model di baris ini: {Math.round(tg * 100)} dari 100 petak
                            </p>
                            <p className={same ? 'font-extrabold text-emerald-700' : 'font-extrabold text-rose-700'}>
                              {same ? 'Sama ✓' : 'Belum sama'}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                </div>
              ) : (
                <p className="text-xs font-medium text-amber-900">
                  Pasang kartu pada kotak kosong, lalu bandingkan dengan model di barisnya.
                </p>
              )}
            </div>
          )}
        </div>
      );
    }

    if (scene.id === 'E6-S09') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-sky-200 bg-sky-50/75 px-4 py-3 text-sm font-bold text-sky-950">
            Gunakan lebih dari satu representasi untuk menjelaskan mengapa{' '}
            <StackedFrac n={3} d={4} size="sm" /> lebih besar daripada 0,68.
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5">
            <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">
              Papan bukti
            </p>
            {s09Picked.size === 0 ? (
              <p className="py-4 text-center text-xs font-semibold text-slate-500">
                Belum ada representasi di papan. Pasang minimal dua dari daftar di bawah.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {s09Picked.has('area') && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-3">
                    <h4 className="mb-2 text-xs font-extrabold text-slate-700 uppercase">
                      Model area
                    </h4>
                    <div className="flex flex-wrap items-center justify-around gap-4">
                      <figure className="flex flex-col items-center gap-1 text-xs font-bold text-slate-700">
                        <AreaGridSvg n={68} label="0,68" />
                        <figcaption>0,68 · 68 petak</figcaption>
                      </figure>
                      <figure className="flex flex-col items-center gap-1 text-xs font-bold text-slate-700">
                        <AreaGridSvg n={75} label="3/4 = 0,75" />
                        <figcaption>3/4 = 0,75 · 75 petak</figcaption>
                      </figure>
                    </div>
                  </div>
                )}
                {s09Picked.has('garis') && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-3">
                    <h4 className="mb-2 text-xs font-extrabold text-slate-700 uppercase">
                      Garis bilangan (diperbesar)
                    </h4>
                    <NumberLineCompareSvg />
                  </div>
                )}
                {s09Picked.has('simbol') && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-3">
                    <h4 className="mb-2 text-xs font-extrabold text-slate-700 uppercase">
                      Simbol
                    </h4>
                    <div className="flex flex-wrap items-center justify-center gap-4 text-base font-extrabold text-slate-900">
                      <span>
                        <StackedFrac n={3} d={4} size="sm" /> = 0,75
                      </span>
                      <span>0,75 &gt; 0,68</span>
                      <span>
                        <StackedFrac n={3} d={4} size="sm" /> &gt; 0,68
                      </span>
                    </div>
                  </div>
                )}
                {s09Picked.has('angka') && (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
                    <h4 className="font-extrabold uppercase">Angka saja</h4>
                    <p className="mt-1">
                      3 · 4 · 68: angka-angka ini dibandingkan satu per satu, padahal 68 berarti 68
                      perseratus. Kartu ini belum menunjukkan besar nilai.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {REPS9.map((r) => {
              const on = s09Picked.has(r.id);
              return (
                <button
                  key={r.id}
                  type="button"
                  disabled={isLocked}
                  aria-pressed={on}
                  onClick={() => {
                    play('click');
                    setFeedback(null);
                    setS09Picked((prev) => {
                      const next = new Set(prev);
                      if (next.has(r.id)) next.delete(r.id);
                      else next.add(r.id);
                      return next;
                    });
                  }}
                  className={`min-h-[44px] rounded-xl border-2 px-4 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                    on
                      ? 'border-sky-600 bg-sky-600 text-white'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-sky-400'
                  }`}
                >
                  {r.t}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">
              Kesimpulanmu
            </p>
            {JUST.map((j) => (
              <button
                key={j.id}
                type="button"
                disabled={isLocked}
                onClick={() => {
                  play('click');
                  setS09Just(j.id);
                  setFeedback(null);
                }}
                className={`min-h-[46px] rounded-2xl border-2 px-4 py-2.5 text-left text-xs font-bold transition-all sm:text-sm ${
                  s09Just === j.id
                    ? 'border-sky-500 bg-sky-50 text-sky-950'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300'
                }`}
              >
                {j.t}
              </button>
            ))}
          </div>
        </div>
      );
    }

    // E6-S10
    return (
      <div className="flex flex-col gap-4">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-sm font-extrabold text-slate-900">1. {Q1.p}</legend>
          {Q1.o.map((opt) => (
            <button
              key={opt.id}
              type="button"
              disabled={isLocked}
              onClick={() => {
                play('click');
                setS10Q1(opt.id);
                setFeedback(null);
              }}
              className={`min-h-[46px] rounded-2xl border-2 px-4 py-2.5 text-left text-xs font-bold transition-all sm:text-sm ${
                s10Q1 === opt.id
                  ? 'border-sky-500 bg-sky-50 text-sky-950'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300'
              }`}
            >
              {opt.t}
            </button>
          ))}
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-sm font-extrabold text-slate-900">2. {Q2.p}</legend>
          {Q2.o.map((opt) => (
            <button
              key={opt.id}
              type="button"
              disabled={isLocked}
              onClick={() => {
                play('click');
                setS10Q2(opt.id);
                setFeedback(null);
              }}
              className={`min-h-[46px] rounded-2xl border-2 px-4 py-2.5 text-left text-xs font-bold transition-all sm:text-sm ${
                s10Q2 === opt.id
                  ? 'border-sky-500 bg-sky-50 text-sky-950'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300'
              }`}
            >
              {opt.t}
            </button>
          ))}
        </fieldset>

        <div className="flex flex-col gap-2">
          <label htmlFor="e6-m2-q3" className="text-sm font-extrabold text-slate-900">
            3. Bagaimana kamu memastikan bahwa nilai tidak berubah ketika berganti representasi?
          </label>
          <div className="flex flex-wrap gap-2">
            {[
              'Aku mengecek lewat…',
              'Nilainya tetap karena…',
              'Aku membandingkan dengan…',
            ].map((starter) => (
              <button
                key={starter}
                type="button"
                disabled={isLocked}
                onClick={() => {
                  play('click');
                  setS10Q3((prev) => (prev ? `${prev} ${starter}` : starter));
                }}
                className="min-h-[38px] rounded-xl border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-sky-900 hover:bg-sky-100"
              >
                {starter}
              </button>
            ))}
          </div>
          <textarea
            id="e6-m2-q3"
            rows={4}
            disabled={isLocked}
            value={s10Q3}
            onChange={(e) => {
              setS10Q3(e.target.value);
              setFeedback(null);
            }}
            placeholder="Tulis dengan kata-katamu sendiri"
            className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE 6 · MISI 2 · DT 6.2 COORDINATE"
      missionTitle="The Labyrinth of Representations · Labirin Representasi"
      missionSubtitle="Memilih, menerjemahkan, dan menggabungkan representasi pecahan, desimal, area, garis bilangan, dan simbol."
      stageLabel={scene.tag}
      stageTip={scene.stageHint}
      stageFooter={`Coordination Prism: ${litPrism} dari 5 keping menyala · Sentuh atau seret untuk berinteraksi`}
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1} dari ${SCENES.length} · Skor ${score}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      sceneIcon={scene.icon}
      kicker={scene.tag}
      title={finished ? 'Misi 2 Selesai!' : scene.title}
      description={
        finished
          ? 'Kamu memilih, menerjemahkan, dan menggabungkan representasi dengan konsisten.'
          : scene.ins
      }
      feedback={feedback}
      actionLabel={
        finished
          ? onNextMission
            ? 'Lanjut ke Misi 3: Bengkel Strategi'
            : 'Kembali ke peta misi'
          : mode === 'next'
            ? sceneIndex < SCENES.length - 1
              ? `Lanjut ke ${SCENES[sceneIndex + 1].id}`
              : 'Selesaikan misi'
            : 'Periksa jawaban'
      }
      onAction={handleAction}
      onRestart={handleRestart}
      onBackToMap={onBackToMap}
      showBackToMapButton
      tinyNote="Kamu bisa mengubah jawaban sebelum memeriksa. Salah itu bagian dari proses."
      stageContent={renderStage()}
      panelExtras={
        <div className="flex flex-col gap-3">
          <NpcDialogCard
            avatar={scene.avatar}
            speaker={scene.speaker}
            text={mode === 'next' || finished ? scene.sayDone : scene.say}
          />
          {!isLocked && (
            <HintButtonPanel hintText={hintText} onAskHint={handleAskHint} />
          )}
          <DidacticalGatePanel
            title="Didactical Gate – Representation Coordination Gate"
            items={GATE_ITEMS}
            passedIds={passed}
          />
        </div>
      }
    />
  );
}
