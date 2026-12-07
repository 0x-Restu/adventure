import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import { DidacticalGatePanel, NpcDialogCard, StackedFrac } from '../e3/FractionVisuals';
import {
  approxEq,
  CouncilBarSvg,
  CrownSvg,
  HintButtonPanel,
  ModelOptionSvg,
  parseFlexNum,
  parseFlexPct,
} from './E06Visuals';

interface E06M04MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
  onGoToReflection?: () => void;
}

const SCENES = [
  {
    id: 'E6-S16',
    tag: 'CHALLENGE',
    speaker: 'Dewan Benteng Integrasi',
    avatar: '🏰',
    icon: '📜',
    title: 'Hadapi tantangan terpadu',
    say: 'Selamat datang di Citadel of Integrated Thinking! Di sini semua yang sudah kamu pelajari bekerja bersama. Baca tantangannya dengan teliti.',
    sayDone: 'Semua kepingan sudah terhubung. Dari sini kita bisa menyusun jalan keluar.',
    ins: 'Kelompokkan tiap kartu: diketahui, ditanyakan, atau tidak perlu. Lalu pilih konsep matematika yang akan kamu butuhkan.',
    stageHint: 'Kenali informasi dan konsepnya',
    gate: 'connect',
  },
  {
    id: 'E6-S17',
    tag: 'STRUCTURE',
    speaker: 'Dewan Benteng Integrasi',
    avatar: '🏰',
    icon: '📐',
    title: 'Susun dan modelkan masalah',
    say: 'Sebelum menghitung, susun dulu masalahnya: apa yang diketahui, apa yang ditanya, bagaimana modelnya, dan strategi apa yang dipakai.',
    sayDone: 'Masalah sudah tertata rapi. Model dan strategimu akan menjadi peta untuk perhitungan.',
    ins: 'Lengkapi keempat bagian: Diketahui, Ditanya, Model, dan Strategi. Pakai ketuk atau pilih.',
    stageHint: 'Isi Diketahui, Ditanya, Model, Strategi',
    gate: 'model',
  },
  {
    id: 'E6-S18',
    tag: 'REASON',
    speaker: 'Dewan Benteng Integrasi',
    avatar: '🏰',
    icon: '⚖️',
    title: 'Bernalar lewat model',
    say: 'Saatnya menghitung sepanjang model yang sudah kamu susun. Setiap langkah perlu dihitung dan dijelaskan alasannya.',
    sayDone: 'Setiap langkah punya hasil dan punya alasan. Itulah bernalar lewat model.',
    ins: 'Hitung tahap demi tahap. Setelah hitungan benar, pilih alasan yang menjelaskan mengapa langkah itu benar.',
    stageHint: 'Hitung dan jelaskan tiap langkah',
    gate: 'strategy',
  },
  {
    id: 'E6-S19',
    tag: 'VALIDATE',
    speaker: 'Dewan Benteng Integrasi',
    avatar: '🏰',
    icon: '🛡️',
    title: 'Validasi dan uji hasilmu',
    say: 'Apakah hasilmu masuk akal? Ayo uji dari beberapa sisi, lalu coba kondisi yang berbeda.',
    sayDone: 'Hasilmu lolos semua pengujian, dan strateginya terbukti berlaku untuk total jus yang berbeda.',
    ins: 'Lakukan cek jumlah, cek rasio, dan cek konteks, lalu coba kondisi lain. Kamu boleh memeriksa sebagian dulu.',
    stageHint: 'Empat cara menguji hasil',
    gate: 'validate',
  },
  {
    id: 'E6-S20',
    tag: 'PRESENT',
    speaker: 'Dewan Benteng Integrasi',
    avatar: '🏰',
    icon: '👑',
    title: 'Presentasikan solusi terpadu',
    say: 'Kini saatnya menyampaikan solusimu kepada seisi benteng. Susun presentasi yang runtut, lengkap, dan meyakinkan.',
    sayDone: 'Presentasimu utuh. Integrated Thinking Crown kini milikmu.',
    ins: 'Pilih kalimat terbaik untuk setiap bagian presentasi, lalu tuliskan kesimpulanmu dengan kata-katamu sendiri.',
    stageHint: 'Susun Format Presentasi Solusi',
    gate: 'communicate',
  },
] as const;

const GATE_ITEMS = [
  { id: 'connect', text: 'Menghubungkan informasi & konsep (S16)' },
  { id: 'model', text: 'Menyusun diketahui, ditanya, model & strategi (S17)' },
  { id: 'strategy', text: 'Menghitung & memberi alasan tiap langkah (S18)' },
  { id: 'validate', text: 'Validasi jumlah, rasio, konteks & kondisi 9 L (S19)' },
  { id: 'communicate', text: 'Mempresentasikan solusi terpadu (S20)' },
] as const;

const INFO16 = [
  { id: 'i1', c: 'known', t: 'Total jus buah: 7,5 liter' },
  { id: 'i2', c: 'known', t: 'Sebanyak 2/5 dari seluruh jus dipakai bersama untuk acara bersama' },
  { id: 'i3', c: 'known', t: 'Sisa jus dibagikan ke 3 wilayah dengan perbandingan 3 : 2 : 1' },
  { id: 'i4', c: 'asked', t: 'Banyak liter jus yang diterima setiap wilayah' },
  { id: 'i5', c: 'skip', t: 'Jus buah itu berwarna jingga' },
  { id: 'i6', c: 'skip', t: 'Kerajaan Pengetahuan memiliki banyak menara' },
] as const;

const CLS16 = [
  { id: 'known', t: 'Diketahui' },
  { id: 'asked', t: 'Ditanyakan' },
  { id: 'skip', t: 'Tidak perlu' },
] as const;

const CONC16 = [
  { id: 'k1', ok: true, t: 'Perkalian pecahan (2/5 dari 7,5)' },
  { id: 'k2', ok: true, t: 'Pengurangan (sisa jus)' },
  { id: 'k3', ok: true, t: 'Perbandingan atau rasio (3 : 2 : 1)' },
  { id: 'k4', ok: true, t: 'Penjumlahan (total bagian 3 + 2 + 1)' },
  { id: 'k5', ok: false, t: 'Luas persegi panjang' },
  { id: 'k6', ok: false, t: 'Akar kuadrat' },
] as const;

const TANYA17 = [
  { id: 'q1', t: 'Banyak liter jus yang diterima setiap wilayah (A, B, dan C)' },
  { id: 'q2', t: 'Banyak liter jus yang dipakai untuk acara bersama' },
  { id: 'q3', t: 'Banyak liter jus seluruhnya' },
] as const;

const MODELS17 = [
  { id: 'b' as const, t: 'Satu batang 7,5 L dibagi tiga sama besar' },
  { id: 'a' as const, t: 'Batang 7,5 L: 2/5 dipakai, sisanya dibagi 3 : 2 : 1' },
  { id: 'c' as const, t: 'Batang dibagi lima: 2 bagian dipakai, sisanya dibiarkan utuh' },
] as const;

const OPT17 = [
  { id: 'o3', t: 'Bagi sisa jus sesuai rasio 3 : 2 : 1' },
  { id: 'o4', t: 'Bagi 7,5 L menjadi 3 bagian sama besar' },
  { id: 'o1', t: 'Hitung jus yang dipakai bersama: 2/5 × 7,5' },
  { id: 'o2', t: 'Hitung sisa jus: 7,5 − jus yang dipakai' },
] as const;

const STEPS18 = [
  {
    title: 'Jus yang dipakai bersama',
    hint: 'Dua perlima dari 7,5: bagi 7,5 menjadi 5 bagian sama besar, lalu ambil 2 bagian.',
    pass: 'Benar: 2/5 × 7,5 = 3,0 L dipakai untuk acara bersama.',
    reason: {
      q: 'Mengapa langkah ini memakai perkalian?',
      opts: [
        {
          id: 'r1',
          lv: 1,
          t: 'Karena soalnya memakai pecahan.',
          fb: 'Alasan ini belum menjelaskan hubungannya. Mengapa pecahan 2/5 membuat kita mengalikan?',
        },
        {
          id: 'r2',
          lv: 2,
          t: '"2/5 dari seluruh jus" berarti mengambil 2/5 bagian dari 7,5 L, jadi 7,5 dikali 2/5.',
          fb: '',
        },
        {
          id: 'r3',
          lv: 0,
          t: 'Karena jus harus dibagi sama rata.',
          fb: 'Soal tidak meminta pembagian sama rata. Bagian yang dipakai adalah 2/5 dari seluruh jus.',
        },
      ],
    },
  },
  {
    title: 'Sisa jus',
    hint: 'Sisa adalah jus semula dikurangi jus yang sudah dipakai: 7,5 − 3,0.',
    pass: 'Benar: sisa jus 4,5 L. Inilah yang akan dibagikan ke tiga wilayah.',
    reason: {
      q: 'Mengapa jus yang dipakai dikurangkan dari total?',
      opts: [
        {
          id: 'r1',
          lv: 2,
          t: 'Sisa adalah jus semula dikurangi bagian yang sudah dipakai, dan sisa inilah yang dibagikan ke wilayah.',
          fb: '',
        },
        {
          id: 'r2',
          lv: 0,
          t: 'Supaya jumlahnya bertambah menjadi 7,5.',
          fb: 'Mengurangkan justru mencari bagian yang tersisa, bukan menambah.',
        },
        {
          id: 'r3',
          lv: 1,
          t: 'Karena hasilnya harus lebih kecil.',
          fb: 'Benar hasilnya lebih kecil, tetapi itu akibatnya, bukan alasannya. Apa yang sebenarnya kamu cari?',
        },
      ],
    },
  },
  {
    title: 'Bagi sisa jus sesuai rasio 3 : 2 : 1',
    hint: 'Rasio 3 : 2 : 1 membagi sisa 4,5 L menjadi 6 bagian sama besar. Wilayah A memegang 3/6 bagian, B memegang 2/6, dan C memegang 1/6.',
    pass: 'Benar: 6 bagian, jadi A = 3/6 × 4,5 = 2,25 L, B = 2/6 × 4,5 = 1,5 L, dan C = 1/6 × 4,5 = 0,75 L.',
    reason: {
      q: 'Mengapa sisa jus dibagi menjadi 6 bagian?',
      opts: [
        {
          id: 'r1',
          lv: 0,
          t: 'Karena 4,5 dibagi 3 untuk tiga wilayah.',
          fb: 'Rasio 3 : 2 : 1 berarti bagiannya tidak sama. Pikirkan berapa bagian seluruhnya pada rasio itu.',
        },
        {
          id: 'r2',
          lv: 1,
          t: 'Karena ketiga wilayah harus mendapat jus.',
          fb: 'Itu benar tetapi belum menjelaskan angka 6. Dari mana angka 6 muncul?',
        },
        {
          id: 'r3',
          lv: 2,
          t: 'Rasio 3 : 2 : 1 berarti 3 + 2 + 1 = 6 bagian sama besar; A mendapat 3 bagian, B 2 bagian, dan C 1 bagian.',
          fb: '',
        },
      ],
    },
  },
] as const;

const V1OPTS = [
  { id: 'sisa', t: 'Sisa jus (4,5 L)' },
  { id: 'total', t: 'Total jus (7,5 L)' },
  { id: 'pakai', t: 'Jus yang dipakai bersama (3,0 L)' },
] as const;

const V2OPTS = [
  { id: 'x1', t: 'Kurangi ketiganya dengan 0,75, sehingga hasilnya 1,5 : 0,75 : 0.' },
  {
    id: 'ok',
    t: 'Bagi ketiganya dengan 0,75: 2,25 : 1,5 : 0,75 menjadi 3 : 2 : 1, sama dengan rasio pada soal.',
  },
  { id: 'x2', t: 'Jumlahkan ketiganya (4,5), jadi rasionya 4,5.' },
] as const;

const V3 = [
  { id: 't1', t: 'Semua nilai positif.' },
  { id: 't3', t: 'Wilayah C menerima paling banyak karena bagiannya 1.' },
  {
    id: 't2',
    t: 'Jus dipakai (3,0 L) ditambah jus ketiga wilayah (4,5 L) sama dengan 7,5 L, tidak melebihi jus semula.',
  },
  { id: 't4', t: 'Wilayah A menerima lebih banyak daripada jus untuk acara bersama (3,0 L).' },
] as const;

const V4OPTS = [
  { id: 'tidak', t: 'Tidak. Aku harus menyusun strategi yang benar-benar baru.' },
  { id: 'ya', t: 'Ya. Langkahnya sama, hanya angka totalnya yang berubah.' },
] as const;

const SEC20 = [
  {
    id: 'tafsir',
    t: 'Interpretasi masalah',
    opts: [
      { lv: 1, t: 'Jus 7,5 L dibagikan ke beberapa wilayah.' },
      {
        lv: 2,
        t: 'Tiga wilayah akan dibagi jus 7,5 L. Sebagian (2/5) dipakai bersama, sisanya dibagi dengan rasio 3 : 2 : 1. Yang dicari adalah jus tiap wilayah.',
      },
      { lv: 0, t: 'Soal ini tentang menghitung banyaknya wilayah.' },
    ],
  },
  {
    id: 'info',
    t: 'Informasi penting',
    opts: [
      { lv: 0, t: 'Jus berwarna jingga dan ada tiga wilayah.' },
      { lv: 2, t: 'Total jus 7,5 L; bagian yang dipakai bersama 2/5; rasio tiga wilayah 3 : 2 : 1.' },
      { lv: 1, t: 'Total jus 7,5 L dan rasio 3 : 2 : 1.' },
    ],
  },
  {
    id: 'model',
    t: 'Model / representasi',
    opts: [
      {
        lv: 2,
        t: 'Model batang 7,5 L dibagi menjadi 2/5 (dipakai bersama) dan 3/5 (sisa), lalu sisa dibagi 6 bagian: 3 untuk A, 2 untuk B, 1 untuk C.',
      },
      { lv: 0, t: 'Aku tidak memakai gambar atau model.' },
      { lv: 1, t: 'Aku menggambar batang jus yang dibagi tiga.' },
    ],
  },
  {
    id: 'strategi',
    t: 'Strategi',
    opts: [
      { lv: 1, t: 'Hitung jus yang dipakai, lalu bagi.' },
      { lv: 0, t: 'Bagi 7,5 L menjadi tiga bagian sama besar.' },
      {
        lv: 2,
        t: 'Hitung jus yang dipakai, kurangkan dari total untuk mendapat sisa, lalu bagi sisa menurut rasio 3 : 2 : 1.',
      },
    ],
  },
  {
    id: 'hitung',
    t: 'Perhitungan',
    opts: [
      { lv: 0, t: 'A = 2,25 L, B = 1,5 L, C = 0,75 L.' },
      {
        lv: 1,
        t: 'Sisa jus 4,5 L, lalu dibagi menurut rasio sehingga A = 2,25 L, B = 1,5 L, C = 0,75 L.',
      },
      {
        lv: 2,
        t: '2/5 × 7,5 = 3,0 L; 7,5 − 3,0 = 4,5 L; total bagian 6, jadi A = 3/6 × 4,5 = 2,25 L, B = 2/6 × 4,5 = 1,5 L, C = 1/6 × 4,5 = 0,75 L.',
      },
    ],
  },
  {
    id: 'validasi',
    t: 'Alasan dan validasi',
    opts: [
      {
        lv: 2,
        t: '2,25 + 1,5 + 0,75 = 4,5 L sama dengan sisa; rasionya tetap 3 : 2 : 1; semua nilai positif dan total tidak melebihi 7,5 L. Strategi ini juga berlaku untuk total 9 L.',
      },
      { lv: 0, t: 'Hasilnya pasti benar karena aku sudah menghitung dengan teliti.' },
      { lv: 1, t: 'Jumlah ketiga wilayah sama dengan sisa jus.' },
    ],
  },
] as const;

function concl20Level(t: string): 0 | 1 | 2 {
  const s = String(t).replace(/(\d),(\d)/g, '$1.$2');
  const nums = (s.match(/\d+(?:\.\d+)?(?:\s*\/\s*\d+)?/g) || []).map((x) => parseFlexNum(x));
  const found = [2.25, 1.5, 0.75].filter((v) =>
    nums.some((n) => !Number.isNaN(n) && approxEq(n, v)),
  ).length;
  if (found === 3 && String(t).trim().length >= 30) return 2;
  if (found >= 1) return 1;
  return 0;
}

export function E06M04Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
  onGoToReflection,
}: E06M04MissionProps) {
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

  // S16
  const [s16Cls, setS16Cls] = useState<Record<string, string>>({});
  const [s16Konsep, setS16Konsep] = useState<string[]>([]);
  const [s16Status1, setS16Status1] = useState<Record<string, 'ok' | 'bad'>>({});
  const [s16Status2, setS16Status2] = useState<'ok' | 'bad' | ''>('');
  const [s16Support, setS16Support] = useState(false);

  // S17
  const [s17Total, setS17Total] = useState('');
  const [s17Pakai, setS17Pakai] = useState('');
  const [s17R1, setS17R1] = useState('');
  const [s17R2, setS17R2] = useState('');
  const [s17R3, setS17R3] = useState('');
  const [s17Tanya, setS17Tanya] = useState<string | null>(null);
  const [s17Model, setS17Model] = useState<'a' | 'b' | 'c' | null>(null);
  const [s17Order, setS17Order] = useState<[string, string, string]>(['', '', '']);
  const [s17Status, setS17Status] = useState<Record<string, 'ok' | 'bad' | 'part'>>({});

  // S18
  const [s18K, setS18K] = useState(0);
  const [s18Phase, setS18Phase] = useState<'calc' | 'reason'>('calc');
  const [s18A0, setS18A0] = useState('');
  const [s18A1, setS18A1] = useState('');
  const [s18N2, setS18N2] = useState('');
  const [s18A2, setS18A2] = useState('');
  const [s18B2, setS18B2] = useState('');
  const [s18C2, setS18C2] = useState('');
  const [s18Reason, setS18Reason] = useState<string | null>(null);

  // S19
  const [v1Sum, setV1Sum] = useState('');
  const [v1Cmp, setV1Cmp] = useState<string | null>(null);
  const [v2Opt, setV2Opt] = useState<string | null>(null);
  const [v3List, setV3List] = useState<string[]>([]);
  const [v4A, setV4A] = useState('');
  const [v4B, setV4B] = useState('');
  const [v4C, setV4C] = useState('');
  const [v4Opt, setV4Opt] = useState<string | null>(null);
  const [s19Status, setS19Status] = useState<Record<string, 'ok' | 'bad'>>({});

  // S20
  const [s20Sec, setS20Sec] = useState<Record<string, number>>({});
  const [s20Concl, setS20Concl] = useState('');
  const [s20Tries, setS20Tries] = useState(0);
  const [presScore, setPresScore] = useState(0);

  const scene = SCENES[sceneIndex];
  const isLocked = mode === 'next' || finished;

  const getSceneHint = (level: number): string => {
    if (scene.id === 'E6-S16') {
      if (!s16Support) setS16Support(true);
      if (level < 2) {
        return 'Informasi mana yang saling berhubungan? Konsep apa saja yang mungkin diperlukan? Panel Informasi Pendukung sudah dibuka di atas.';
      }
      return 'Yang sudah ada angkanya adalah diketahui; kalimat tanya adalah ditanyakan; warna dan menara tidak memengaruhi hitungan. "2/5 dari total" memakai perkalian, "sisa" memakai pengurangan, "3 : 2 : 1" memakai rasio dan penjumlahan bagian.';
    }
    if (scene.id === 'E6-S17') {
      if (level < 2) {
        return 'Coba gambarkan terlebih dahulu hubungan antarbagian. Strategi apa yang paling sesuai?';
      }
      return 'Bayangkan 7,5 L sebagai satu batang: potong 2/5 untuk acara bersama, lalu bagi sisanya menurut rasio 3 : 2 : 1. Urutan hitungnya: jus dipakai, sisa, lalu bagi.';
    }
    if (scene.id === 'E6-S18') {
      if (level < 2) {
        return 'Periksa kembali setiap operasi dan tuliskan alasan mengapa langkah tersebut benar.';
      }
      return s18Phase === 'reason'
        ? 'Pilih alasan yang menyebut apa yang dicari dan mengapa operasinya cocok, bukan sekadar hasilnya.'
        : STEPS18[s18K].hint;
    }
    if (scene.id === 'E6-S19') {
      if (level < 2) {
        return 'Apakah hasilmu masuk akal? Bagaimana jika jumlah ini berubah?';
      }
      return 'Cek jumlah: ketiga wilayah harus menghabiskan sisa jus. Cek rasio: bagi ketiga hasil dengan bilangan yang sama. Untuk 9 L: dipakai 2/5 × 9 = 3,6 L, sisa 5,4 L, lalu bagi menurut 3 : 2 : 1.';
    }
    if (level < 2) {
      return 'Pastikan presentasimu memuat model, perhitungan, alasan, validasi, dan kesimpulan.';
    }
    return 'Pilih kalimat yang paling lengkap di tiap bagian: menyebut angka dan alasannya, bukan hanya hasil. Kesimpulan sebaiknya menyebut jus untuk A, B, dan C beserta satuannya.';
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
      customPts ?? Math.max(8, 20 - 2 * wrongCount - 2 * Math.min(hintCount, 2));
    const nextScore = Math.min(100, score + pts);
    setScore(nextScore);
    if (scene.gate) {
      setPassed((prev) => new Set(prev).add(scene.gate));
    }
    setMode('next');
    play(sceneIndex === SCENES.length - 1 ? 'complete' : 'correct');
    setFeedback({ message: `${msg} (+${pts} poin)`, isSuccess: true });
  };

  const handleAction = () => {
    if (finished) {
      if (onGoToReflection) onGoToReflection();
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
          `Benteng Integrasi selesai dengan skor ${score}/100 (Skor rubrik presentasi: ${presScore}/100). Siswa memodelkan pembagian 7,5 L jus (2/5 acara bersama, sisa 4,5 L dibagi rasio 3:2:1 menjadi A=2,25 L, B=1,5 L, C=0,75 L), memvalidasi 4 aspek termasuk skenario 9 L, dan mempresentasikan solusi terpadu.`,
          [
            'Mengklasifikasikan informasi, menyusun model batang rasio 3:2:1, dan strategi penyelesaian',
            'Menghitung serta menjustifikasi setiap tahap penyelesaian secara relasional',
            'Memvalidasi hasil (jumlah, rasio, konteks, skenario 9 L) dan mempresentasikan solusi terpadu',
          ],
        );
      }
      return;
    }

    if (scene.id === 'E6-S16') {
      if (INFO16.some((c) => !s16Cls[c.id])) {
        recordFail(
          'Setiap kartu perlu dikelompokkan: diketahui, ditanyakan, atau tidak perlu.',
          [],
          [],
          false,
        );
        return;
      }
      if (s16Konsep.length === 0) {
        recordFail(
          'Pilih konsep yang menurutmu dibutuhkan untuk menyelesaikan masalah ini.',
          [],
          [],
          false,
        );
        return;
      }
      const st1: Record<string, 'ok' | 'bad'> = {};
      let ok1 = 0;
      INFO16.forEach((c) => {
        const g = s16Cls[c.id] === c.c;
        st1[c.id] = g ? 'ok' : 'bad';
        if (g) ok1++;
      });
      const need = CONC16.filter((c) => c.ok).map((c) => c.id);
      const cs = new Set(s16Konsep);
      const missing = need.filter((id) => !cs.has(id)).length;
      const extra = s16Konsep.filter((id) => !need.includes(id as typeof need[number])).length;
      const st2 = missing === 0 && extra === 0 ? 'ok' : 'bad';
      setS16Status1(st1);
      setS16Status2(st2);

      if (ok1 === 6 && st2 === 'ok') {
        passScene(
          'Semua terhubung! Total jus, bagian 2/5, dan rasio 3 : 2 : 1 saling berkaitan, dan yang ditanyakan adalah jus tiap wilayah. Perkalian, pengurangan, rasio, dan penjumlahan bagian akan bekerja bersama.',
        );
        return;
      }
      const p: string[] = [];
      if (ok1 < 6) {
        if (st1.i4 === 'bad') {
          p.push(
            'Yang ditanyakan di akhir soal belum diketahui hasilnya. Cari kartu yang berupa pertanyaan.',
          );
        } else if (INFO16.some((c) => c.c === 'skip' && st1[c.id] === 'bad')) {
          p.push(
            'Ada kartu yang tidak memengaruhi hitungan, seperti warna jus dan banyak menara.',
          );
        } else {
          p.push(
            'Tinjau kartu yang bertanda merah: apakah itu sudah diketahui, ditanyakan, atau tidak perlu?',
          );
        }
      }
      if (st2 === 'bad') {
        p.push(
          missing > 0
            ? 'Masih ada konsep yang dibutuhkan dan belum kamu pilih.'
            : 'Ada konsep yang tidak dibutuhkan dalam masalah ini.',
        );
      }
      recordFail(
        `${ok1} dari 6 kartu tepat${st2 === 'ok' ? ', konsep tepat' : ', konsep perlu ditinjau'}. ${p.join(' ')}`,
        s16Konsep,
      );
      return;
    }

    if (scene.id === 'E6-S17') {
      const miss: string[] = [];
      if (
        !s17Total.trim() ||
        !s17Pakai.trim() ||
        !s17R1.trim() ||
        !s17R2.trim() ||
        !s17R3.trim()
      ) {
        miss.push('Diketahui');
      }
      if (!s17Tanya) miss.push('Ditanya');
      if (!s17Model) miss.push('Model');
      if (s17Order.some((x) => !x)) miss.push('Strategi');
      if (miss.length > 0) {
        recordFail(`Bagian yang masih kosong: ${miss.join(', ')}.`, [], [], false);
        return;
      }

      const s: Record<string, 'ok' | 'bad' | 'part'> = {};
      const msg: Record<string, string> = {};
      const tot = parseFlexNum(s17Total);
      const pk = parseFlexPct(s17Pakai);
      const r = [parseFlexNum(s17R1), parseFlexNum(s17R2), parseFlexNum(s17R3)];
      const rOk = approxEq(r[0], 3) && approxEq(r[1], 2) && approxEq(r[2], 1);
      s.kenal = approxEq(tot, 7.5) && approxEq(pk, 0.4) && rOk ? 'ok' : 'bad';
      msg.kenal = !approxEq(tot, 7.5)
        ? 'Total jus adalah 7,5 liter, bukan jus yang dipakai atau sisanya.'
        : approxEq(pk, 0.6)
          ? '3/5 adalah bagian sisa. Yang dipakai bersama adalah 2/5 dari seluruh jus (boleh ditulis 0,4).'
          : !approxEq(pk, 0.4)
            ? 'Bagian yang dipakai bersama adalah 2/5 dari seluruh jus (boleh ditulis 0,4).'
            : 'Tulis rasio ketiga wilayah berurutan: A : B : C = 3 : 2 : 1.';
      s.tanya = s17Tanya === 'q1' ? 'ok' : 'bad';
      msg.tanya =
        s17Tanya === 'q2'
          ? 'Jus untuk acara bersama hanya langkah di tengah jalan. Yang ditanyakan di akhir adalah jus tiap wilayah.'
          : 'Total jus sudah diketahui. Yang ditanyakan adalah jus tiap wilayah.';
      s.model = s17Model === 'a' ? 'ok' : s17Model === 'c' ? 'part' : 'bad';
      msg.model =
        s17Model === 'c'
          ? 'Modelmu sudah menunjukkan 2/5 dan sisanya, tetapi belum menunjukkan pembagian 3 : 2 : 1 untuk tiga wilayah.'
          : 'Membagi 7,5 L menjadi tiga sama besar mengabaikan 2/5 yang dipakai bersama dan perbandingan 3 : 2 : 1.';
      const exp = ['o1', 'o2', 'o3'];
      const set = new Set(s17Order);
      if (s17Order.every((x, i) => x === exp[i])) {
        s.strategi = 'ok';
      } else {
        s.strategi = 'bad';
        msg.strategi = s17Order.includes('o4')
          ? 'Membagi 7,5 L sama besar tidak sesuai dengan soal: 2/5 dipakai dulu, dan sisanya dibagi dengan rasio 3 : 2 : 1.'
          : set.size < 3
            ? 'Satu langkah tidak boleh dipakai dua kali. Pilih tiga langkah yang berbeda.'
            : 'Perhatikan urutannya: hasil satu langkah menjadi bahan langkah berikutnya. Apa yang harus diketahui lebih dulu?';
      }
      setS17Status(s);
      const keys = ['kenal', 'tanya', 'model', 'strategi'] as const;
      const okN = keys.filter((k) => s[k] === 'ok').length;
      if (okN === 4) {
        passScene(
          'Model dan strategi tepat dan lengkap! Kamu tahu apa yang diketahui dan ditanya, punya model yang menunjukkan hubungan antarbagian, dan urutan langkah yang jelas: pakai, sisa, lalu bagi.',
        );
        return;
      }
      const firstBad = keys.find((k) => s[k] !== 'ok')!;
      recordFail(`${okN} dari 4 bagian sudah tepat. ${msg[firstBad]}`, [
        s17Tanya || '-',
        s17Model || '-',
      ]);
      return;
    }

    if (scene.id === 'E6-S18') {
      const step = STEPS18[s18K];
      const last = s18K === STEPS18.length - 1;
      if (s18Phase === 'calc') {
        if (s18K === 0) {
          if (!s18A0.trim()) {
            recordFail('Ketik hasilnya pada kotak yang menyala, lalu periksa.', [], [], false);
            return;
          }
          const x = parseFlexNum(s18A0);
          if (Number.isNaN(x)) {
            recordFail('Tulis jawaban sebagai bilangan, misalnya 2,5 atau 5/2.', [], [], false);
            return;
          }
          if (!approxEq(x, 3)) {
            const msg = approxEq(x, 4.5)
              ? '4,5 L adalah sisa jus (3/5 bagian). Di langkah ini yang dicari bagian yang dipakai bersama, yaitu 2/5 dari 7,5.'
              : approxEq(x, 18.75)
                ? '"2/5 dari 7,5" berarti dikali, bukan dibagi. Hasil pembagian ini bahkan lebih besar dari seluruh jus.'
                : x > 7.5
                  ? 'Jus yang dipakai tidak mungkin lebih banyak dari seluruh jus (7,5 L).'
                  : step.hint;
            recordFail(`Tahap 1 belum tepat. ${msg}`, [], [{ label: step.title, value: s18A0 }]);
            return;
          }
        } else if (s18K === 1) {
          if (!s18A1.trim()) {
            recordFail('Ketik hasilnya pada kotak yang menyala, lalu periksa.', [], [], false);
            return;
          }
          const x = parseFlexNum(s18A1);
          if (Number.isNaN(x)) {
            recordFail('Tulis jawaban sebagai bilangan, misalnya 2,5 atau 5/2.', [], [], false);
            return;
          }
          if (!approxEq(x, 4.5)) {
            const msg = approxEq(x, 10.5)
              ? 'Itu hasil menjumlahkan. Sisa berarti jus semula dikurangi yang sudah dipakai.'
              : approxEq(x, 3)
                ? '3,0 L adalah jus yang dipakai bersama. Sisa = 7,5 − 3,0.'
                : step.hint;
            recordFail(`Tahap 2 belum tepat. ${msg}`, [], [{ label: step.title, value: s18A1 }]);
            return;
          }
        } else {
          if (!s18N2.trim() || !s18A2.trim() || !s18B2.trim() || !s18C2.trim()) {
            recordFail('Ketik hasilnya pada kotak yang menyala, lalu periksa.', [], [], false);
            return;
          }
          const n = parseFlexNum(s18N2);
          const a = parseFlexNum(s18A2);
          const b = parseFlexNum(s18B2);
          const c = parseFlexNum(s18C2);
          if ([n, a, b, c].some(Number.isNaN)) {
            recordFail('Tulis jawaban sebagai bilangan, misalnya 2,5 atau 5/2.', [], [], false);
            return;
          }
          if (!approxEq(n, 6)) {
            const msg = approxEq(n, 5)
              ? '3 + 2 = 5, tetapi masih ada 1 bagian milik wilayah C. Total bagian = 3 + 2 + 1.'
              : approxEq(n, 3)
                ? '3 adalah banyaknya wilayah. Yang dijumlahkan adalah bagian pada rasio: 3 + 2 + 1.'
                : 'Jumlahkan semua bagian pada rasio 3 : 2 : 1.';
            recordFail(`Tahap 3 belum tepat. ${msg}`, [], [{ label: 'Total bagian', value: s18N2 }]);
            return;
          }
          if (!approxEq(a, 2.25)) {
            const msg = approxEq(a, 1.5)
              ? 'Itu hasil membagi 4,5 sama rata untuk 3 wilayah. Rasio 3 : 2 : 1 membuat bagiannya berbeda: wilayah A mendapat 3 dari 6 bagian.'
              : approxEq(a, 3.75)
                ? 'Kamu memakai total 7,5 L. Yang dibagi menurut rasio adalah sisa jus, 4,5 L.'
                : 'Wilayah A mendapat 3 dari 6 bagian: 3/6 × 4,5. Hitung dengan teliti.';
            recordFail(`Tahap 3 belum tepat. ${msg}`, [], [{ label: 'Wilayah A', value: s18A2 }]);
            return;
          }
          if (!approxEq(b, 1.5)) {
            recordFail(
              'Tahap 3 belum tepat. Wilayah B mendapat 2 dari 6 bagian: 2/6 × 4,5.',
              [],
              [{ label: 'Wilayah B', value: s18B2 }],
            );
            return;
          }
          if (!approxEq(c, 0.75)) {
            recordFail(
              'Tahap 3 belum tepat. Wilayah C mendapat 1 dari 6 bagian: 1/6 × 4,5.',
              [],
              [{ label: 'Wilayah C', value: s18C2 }],
            );
            return;
          }
        }

        play('correct');
        setS18Phase('reason');
        setS18Reason(null);
        setFeedback({
          message: `Tahap ${s18K + 1} benar! ${step.pass} Sekarang pilih alasan yang menjelaskan langkah ini.`,
          isSuccess: true,
        });
        return;
      }

      if (!s18Reason) {
        recordFail(
          'Pilih satu alasan yang menjelaskan mengapa langkah ini benar, lalu periksa.',
          [],
          [],
          false,
        );
        return;
      }
      const opt = step.reason.opts.find((o) => o.id === s18Reason)!;
      if (opt.lv < 2) {
        recordFail(
          `${opt.lv === 1 ? 'Alasannya belum cukup jelas' : 'Alasannya belum sesuai'}. ${opt.fb}`,
          [s18Reason],
        );
        return;
      }
      if (last) {
        passScene(
          'Tiga wilayah, tiga hasil, semuanya beralasan! A menerima 2,25 L, B menerima 1,5 L, dan C menerima 0,75 L. Setiap langkah kamu hitung dan jelaskan alasannya.',
        );
      } else {
        play('correct');
        setS18K((prev) => prev + 1);
        setS18Phase('calc');
        setS18Reason(null);
        setFeedback({
          message: `Alasanmu tepat! Lanjut ke tahap ${s18K + 2}.`,
          isSuccess: true,
        });
      }
      return;
    }

    if (scene.id === 'E6-S19') {
      const done = {
        b1: v1Sum.trim() !== '' && !!v1Cmp,
        b2: !!v2Opt,
        b3: v3List.length > 0,
        b4: v4A.trim() !== '' && v4B.trim() !== '' && v4C.trim() !== '' && !!v4Opt,
      };
      const doneCount = Object.values(done).filter(Boolean).length;
      if (doneCount === 0) {
        recordFail(
          'Isi salah satu pengecekan, lalu periksa. Validasi yang kuat memeriksa hasil dari beberapa sisi.',
          [],
          [],
          false,
        );
        return;
      }

      const s: Record<string, 'ok' | 'bad'> = {};
      const msg: Record<string, string> = {};
      if (done.b1) {
        const x = parseFlexNum(v1Sum);
        const okSum = !Number.isNaN(x) && approxEq(x, 4.5);
        s.b1 = okSum && v1Cmp === 'sisa' ? 'ok' : 'bad';
        msg.b1 = !okSum
          ? 'Jumlahkan 2,25 + 1,5 + 0,75 dengan teliti.'
          : 'Bandingkan dengan jus yang memang dibagikan ke tiga wilayah, yaitu sisa setelah acara bersama.';
      }
      if (done.b2) {
        s.b2 = v2Opt === 'ok' ? 'ok' : 'bad';
        msg.b2 =
          v2Opt === 'x1'
            ? 'Rasio tidak tetap bila semua suku dikurangi. Rasio sama bila semua suku dibagi atau dikali bilangan yang sama.'
            : 'Menjumlahkan menghasilkan total, bukan rasio. Coba bagi ketiga hasil dengan bilangan yang sama.';
      }
      if (done.b3) {
        const want = ['t1', 't2'];
        const ok = want.every((id) => v3List.includes(id)) && v3List.every((id) => want.includes(id));
        s.b3 = ok ? 'ok' : 'bad';
        msg.b3 = v3List.includes('t3')
          ? 'Wilayah C mendapat 1 dari 6 bagian, jadi justru paling sedikit.'
          : v3List.includes('t4')
            ? '2,25 L lebih kecil dari 3,0 L, jadi wilayah A menerima lebih sedikit daripada acara bersama.'
            : 'Masih ada pernyataan benar yang belum kamu pilih.';
      }
      if (done.b4) {
        const a = parseFlexNum(v4A);
        const b = parseFlexNum(v4B);
        const c = parseFlexNum(v4C);
        const vOk = approxEq(a, 2.7) && approxEq(b, 1.8) && approxEq(c, 0.9);
        s.b4 = vOk && v4Opt === 'ya' ? 'ok' : 'bad';
        msg.b4 =
          approxEq(a, 2.25) && approxEq(b, 1.5) && approxEq(c, 0.75)
            ? 'Itu hasil untuk total 7,5 L. Ulangi langkah yang sama dengan total 9 L.'
            : vOk
              ? 'Strategimu berlaku untuk total berapa pun: langkahnya sama, hanya angkanya yang berubah.'
              : 'Ulangi langkah yang sama dengan total 9 L: bagian dipakai, sisa, lalu bagi menurut rasio 3 : 2 : 1.';
      }
      setS19Status(s);
      const checkedKeys = Object.keys(s);
      const okN = checkedKeys.filter((k) => s[k] === 'ok').length;
      const badKeys = checkedKeys.filter((k) => s[k] === 'bad');
      if (badKeys.length > 0) {
        recordFail(
          `${okN} dari ${checkedKeys.length} pengujian tepat. ${msg[badKeys[0]]}`,
          badKeys,
        );
        return;
      }
      if (doneCount < 4) {
        recordFail(
          `Baru ${doneCount} dari 4 pengujian. Pengujian yang kamu isi sudah tepat. Validasi yang kuat memeriksa dari beberapa sisi, jadi lengkapi pengujian lainnya.`,
          [],
          [],
          false,
        );
        return;
      }
      passScene(
        'Validasi lengkap dan logis! Jumlahnya cocok, rasionya terjaga, konteksnya masuk akal, dan strategimu tetap berlaku saat total jus berubah menjadi 9 L.',
      );
      return;
    }

    // E6-S20
    const miss = SEC20.filter((s) => s20Sec[s.id] == null);
    if (miss.length > 0 || s20Concl.trim().length < 10) {
      recordFail(
        miss.length > 0
          ? `Bagian yang masih kosong: ${miss.map((s) => s.t).join(', ')}.`
          : 'Tulis kesimpulanmu dengan beberapa kata.',
        [],
        [],
        false,
      );
      return;
    }
    const lvs: number[] = SEC20.map((s) => s.opts[s20Sec[s.id]].lv);
    const cl = concl20Level(s20Concl);
    const sum = lvs.reduce((a, b) => a + b, 0) + cl;
    const level: 0 | 1 | 2 = sum >= 12 ? 2 : sum >= 8 ? 1 : 0;
    const weak: string[] = SEC20.filter((_, i) => lvs[i] < 2).map((s) => s.t);
    if (cl < 2) weak.push('Kesimpulan/keputusan');
    if (level < 2 && s20Tries === 0) {
      setS20Tries(1);
      recordFail(
        `Presentasimu hampir siap. Pastikan presentasimu memuat model, perhitungan, alasan, validasi, dan kesimpulan. Bagian yang bisa diperkuat: ${weak.join(', ')}. Kamu boleh mengubah pilihanmu.`,
        weak,
        [{ label: 'Kesimpulan', value: s20Concl.trim() }],
        false,
      );
      return;
    }
    const pScore = Math.round((sum / 14) * 100);
    setPresScore(pScore);
    const pts = { 2: 20, 1: 15, 0: 10 }[level];
    const msgs = [
      `Presentasi tercatat (Skor rubrik: ${pScore}/100). Lain kali, sertakan model, langkah hitung, alasan, dan validasi agar solusimu lebih meyakinkan.`,
      `Presentasi yang cukup baik (Skor rubrik: ${pScore}/100). Hasil dan langkahmu sudah jelas. Tambahkan alasan dan validasi pada setiap bagian agar semakin meyakinkan.`,
      `Presentasi runtut, lengkap, dan meyakinkan! (Skor rubrik: ${pScore}/100). Kamu menyampaikan masalah, model, strategi, perhitungan, alasan, validasi, dan kesimpulan dengan utuh.`,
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
    setS16Cls({});
    setS16Konsep([]);
    setS16Status1({});
    setS16Status2('');
    setS16Support(false);
    setS17Total('');
    setS17Pakai('');
    setS17R1('');
    setS17R2('');
    setS17R3('');
    setS17Tanya(null);
    setS17Model(null);
    setS17Order(['', '', '']);
    setS17Status({});
    setS18K(0);
    setS18Phase('calc');
    setS18A0('');
    setS18A1('');
    setS18N2('');
    setS18A2('');
    setS18B2('');
    setS18C2('');
    setS18Reason(null);
    setV1Sum('');
    setV1Cmp(null);
    setV2Opt(null);
    setV3List([]);
    setV4A('');
    setV4B('');
    setV4C('');
    setV4Opt(null);
    setS19Status({});
    setS20Sec({});
    setS20Concl('');
    setS20Tries(0);
    setPresScore(0);
  };

  const litCrown = mode === 'next' ? sceneIndex + 1 : sceneIndex;

  const renderStage = () => {
    if (finished) {
      const stars = score >= 85 ? 3 : score >= 65 ? 2 : 1;
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-sky-50 p-6 text-center">
          <CrownSvg lit={5} size={120} />
          <h3 className="font-display text-2xl font-extrabold text-slate-900">
            Misi 4 Tuntas · Integrated Thinking Crown Didapat!
          </h3>
          <div className="text-2xl tracking-wider text-amber-500" aria-label={`${stars} dari 3 bintang`}>
            {'★'.repeat(stars)}
            <span className="text-slate-300">{'★'.repeat(3 - stars)}</span>
          </div>
          <p className="max-w-lg text-sm leading-relaxed text-slate-700">
            Kamu menghubungkan konsep, menyusun model, bernalar, memvalidasi, lalu mempresentasikan
            solusi utuh. Itulah berpikir terpadu.
          </p>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-300 bg-white px-5 py-2.5 text-base font-extrabold text-amber-900 shadow-xs">
            <Sparkles className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <span>Skor: {score} / 100 · Rubrik Presentasi: {presScore}/100</span>
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S16') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-sky-200 bg-sky-50/75 p-4 text-sm font-semibold leading-relaxed text-slate-800">
            <p>
              Tiga wilayah di Kerajaan Pengetahuan akan dibagikan 7,5 liter jus buah. Sebanyak{' '}
              <StackedFrac n={2} d={5} size="sm" /> dari seluruh jus dipakai bersama untuk acara
              bersama. Sisa jus dibagikan ke 3 wilayah dengan perbandingan 3 : 2 : 1. Berapa liter
              jus yang diterima setiap wilayah?
            </p>
            {s16Support && (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-bold text-amber-950">
                <p className="uppercase">Informasi Pendukung</p>
                <ul className="mt-1 list-disc pl-4 font-semibold">
                  <li>Total jus = 7,5 L</li>
                  <li>Dipakai bersama = 2/5</li>
                  <li>Rasio wilayah = 3 : 2 : 1</li>
                </ul>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2.5">
            <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">
              Kartu informasi · kelompokkan satu per satu
            </p>
            {INFO16.map((c) => {
              const s = s16Status1[c.id];
              return (
                <div
                  key={c.id}
                  className={`flex flex-col gap-2 rounded-2xl border-2 p-3 sm:flex-row sm:items-center sm:justify-between ${
                    s === 'ok'
                      ? 'border-emerald-400 bg-emerald-50/70'
                      : s === 'bad'
                        ? 'border-rose-400 bg-rose-50/70'
                        : 'border-slate-200 bg-white'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-800 sm:text-sm">{c.t}</span>
                  <div className="flex shrink-0 flex-wrap gap-1.5">
                    {CLS16.map((k) => (
                      <button
                        key={k.id}
                        type="button"
                        disabled={isLocked}
                        onClick={() => {
                          play('click');
                          setS16Cls((p) => ({ ...p, [c.id]: k.id }));
                          setS16Status1((p) => {
                            const n = { ...p };
                            delete n[c.id];
                            return n;
                          });
                        }}
                        className={`min-h-[38px] rounded-xl border-2 px-2.5 py-1 text-xs font-extrabold transition-all ${
                          s16Cls[c.id] === k.id
                            ? 'border-sky-600 bg-sky-600 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300'
                        }`}
                      >
                        {k.t}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-slate-900">
              <span>Konsep yang kamu butuhkan</span>
              {s16Status2 && (
                <span className={s16Status2 === 'ok' ? 'text-emerald-700' : 'text-rose-700'}>
                  {s16Status2 === 'ok' ? '✓ tepat' : '✕ perlu ditinjau'}
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {CONC16.map((c) => {
                const checked = s16Konsep.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={isLocked}
                    aria-pressed={checked}
                    onClick={() => {
                      play('click');
                      setS16Konsep((prev) =>
                        prev.includes(c.id) ? prev.filter((x) => x !== c.id) : [...prev, c.id],
                      );
                      setS16Status2('');
                    }}
                    className={`min-h-[44px] rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition-all ${
                      checked
                        ? 'border-sky-600 bg-sky-50 text-sky-950'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300'
                    }`}
                  >
                    {checked ? '☑ ' : '☐ '}
                    {c.t}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S17') {
      const badge = (k: string) => {
        const s = s17Status[k];
        if (!s) return null;
        return (
          <span
            className={`text-xs font-extrabold ${
              s === 'ok' ? 'text-emerald-700' : s === 'bad' ? 'text-rose-700' : 'text-amber-700'
            }`}
          >
            {s === 'ok' ? '✓ tepat' : s === 'bad' ? '✕ perlu ditinjau' : '≈ hampir'}
          </span>
        );
      };

      return (
        <div className="flex flex-col gap-3.5">
          <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">
            Papan penyusunan masalah
          </p>

          {/* Diketahui */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-slate-900">
              <span>Diketahui</span>
              {badge('kenal')}
            </div>
            <div className="flex flex-col gap-2 text-xs font-bold text-slate-800 sm:text-sm">
              <label className="flex flex-wrap items-center gap-2">
                <span>Total jus =</span>
                <input
                  type="text"
                  disabled={isLocked}
                  value={s17Total}
                  onChange={(e) => {
                    setS17Total(e.target.value);
                    setS17Status((p) => {
                      const n = { ...p };
                      delete n.kenal;
                      return n;
                    });
                  }}
                  placeholder="total jus"
                  className="min-h-[42px] w-24 rounded-xl border-2 border-slate-300 bg-white px-2.5 text-center font-extrabold focus:border-sky-500 focus:outline-none disabled:bg-slate-100"
                />
                <span>liter</span>
              </label>
              <label className="flex flex-wrap items-center gap-2">
                <span>Bagian yang dipakai bersama =</span>
                <input
                  type="text"
                  disabled={isLocked}
                  value={s17Pakai}
                  onChange={(e) => {
                    setS17Pakai(e.target.value);
                    setS17Status((p) => {
                      const n = { ...p };
                      delete n.kenal;
                      return n;
                    });
                  }}
                  placeholder="2/5 atau 0,4"
                  className="min-h-[42px] w-28 rounded-xl border-2 border-slate-300 bg-white px-2.5 text-center font-extrabold focus:border-sky-500 focus:outline-none disabled:bg-slate-100"
                />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <span>Rasio tiga wilayah =</span>
                <input
                  type="text"
                  disabled={isLocked}
                  value={s17R1}
                  onChange={(e) => setS17R1(e.target.value)}
                  placeholder="A"
                  className="min-h-[42px] w-14 rounded-xl border-2 border-slate-300 bg-white text-center font-extrabold focus:border-sky-500 focus:outline-none disabled:bg-slate-100"
                />
                <span>:</span>
                <input
                  type="text"
                  disabled={isLocked}
                  value={s17R2}
                  onChange={(e) => setS17R2(e.target.value)}
                  placeholder="B"
                  className="min-h-[42px] w-14 rounded-xl border-2 border-slate-300 bg-white text-center font-extrabold focus:border-sky-500 focus:outline-none disabled:bg-slate-100"
                />
                <span>:</span>
                <input
                  type="text"
                  disabled={isLocked}
                  value={s17R3}
                  onChange={(e) => setS17R3(e.target.value)}
                  placeholder="C"
                  className="min-h-[42px] w-14 rounded-xl border-2 border-slate-300 bg-white text-center font-extrabold focus:border-sky-500 focus:outline-none disabled:bg-slate-100"
                />
              </div>
            </div>
            <p className="mt-1.5 text-[11px] font-medium text-slate-500">
              Bagian boleh ditulis sebagai pecahan (misalnya 2/5) atau desimal.
            </p>
          </div>

          {/* Ditanya */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-slate-900">
              <span>Ditanya</span>
              {badge('tanya')}
            </div>
            <div className="flex flex-col gap-1.5">
              {TANYA17.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => {
                    play('click');
                    setS17Tanya(q.id);
                    setS17Status((p) => {
                      const n = { ...p };
                      delete n.tanya;
                      return n;
                    });
                  }}
                  className={`min-h-[44px] rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition-all ${
                    s17Tanya === q.id
                      ? 'border-sky-500 bg-sky-50 text-sky-950'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300'
                  }`}
                >
                  {q.t}
                </button>
              ))}
            </div>
          </div>

          {/* Model */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-slate-900">
              <span>Model</span>
              {badge('model')}
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {MODELS17.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => {
                    play('click');
                    setS17Model(m.id);
                    setS17Status((p) => {
                      const n = { ...p };
                      delete n.model;
                      return n;
                    });
                  }}
                  className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-2.5 text-center transition-all ${
                    s17Model === m.id
                      ? 'border-sky-500 bg-sky-50 text-sky-950'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300'
                  }`}
                >
                  <ModelOptionSvg kind={m.id} />
                  <span className="text-xs font-bold">{m.t}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Strategi */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-slate-900">
              <span>Strategi: urutan langkah</span>
              {badge('strategi')}
            </div>
            <div className="flex flex-col gap-2">
              {[0, 1, 2].map((i) => (
                <label key={i} className="flex items-center gap-2">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-extrabold text-white">
                    {i + 1}
                  </span>
                  <select
                    disabled={isLocked}
                    aria-label={`Langkah ${i + 1}`}
                    value={s17Order[i]}
                    onChange={(e) => {
                      const v = e.target.value;
                      setS17Order((prev) => {
                        const n = [...prev] as [string, string, string];
                        n[i] = v;
                        return n;
                      });
                      setS17Status((p) => {
                        const nx = { ...p };
                        delete nx.strategi;
                        return nx;
                      });
                    }}
                    className="min-h-[44px] w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 focus:border-sky-500 focus:outline-none"
                  >
                    <option value="">— pilih langkah —</option>
                    {OPT17.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.t}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </div>

          {isLocked && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3">
              <p className="mb-2 text-xs font-extrabold text-emerald-900 uppercase">Modelmu</p>
              <CouncilBarSvg stage={0} />
            </div>
          )}
        </div>
      );
    }

    if (scene.id === 'E6-S18') {
      const stage = isLocked ? 3 : Math.min(3, s18K + (s18Phase === 'reason' ? 1 : 0));
      const known: string[] = [];
      if (stage >= 1) known.push('Dipakai bersama = 3,0 L');
      if (stage >= 2) known.push('Sisa jus = 4,5 L');
      if (stage >= 3) known.push('A = 2,25 L · B = 1,5 L · C = 0,75 L');

      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-sky-200 bg-sky-50/75 p-4">
            <p className="mb-2 text-xs font-extrabold tracking-wide text-sky-900 uppercase">
              Model yang sedang kamu kerjakan
            </p>
            <CouncilBarSvg stage={stage} />
            <p className="mt-2 text-xs font-semibold text-slate-600">
              {known.length > 0
                ? `Sudah diketahui: ${known.join(' · ')}`
                : 'Belum ada hasil. Selesaikan tahap 1.'}
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            {STEPS18.map((step, k) => {
              const state = isLocked || k < s18K ? 'done' : k === s18K ? 'now' : 'wait';
              const calcDis = state !== 'now' || s18Phase === 'reason';
              return (
                <div
                  key={step.title}
                  className={`rounded-2xl border-2 p-3 transition-all ${
                    state === 'done'
                      ? 'border-emerald-300 bg-emerald-50/75'
                      : state === 'now'
                        ? 'border-amber-400 bg-amber-50/70'
                        : 'border-slate-200 bg-slate-50/60 opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-xs font-extrabold text-white">
                        {k + 1}
                      </span>
                      <span className="text-sm font-extrabold text-slate-900">{step.title}</span>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-slate-700">
                      {state === 'done'
                        ? 'Benar dan beralasan ✓'
                        : state === 'now'
                          ? s18Phase === 'reason'
                            ? 'Alasan'
                            : 'Sekarang'
                          : 'Terkunci'}
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-col gap-2 text-sm font-bold text-slate-800">
                    {k === 0 && (
                      <div className="flex flex-wrap items-center gap-2">
                        <span>
                          <StackedFrac n={2} d={5} size="sm" /> × 7,5 =
                        </span>
                        <input
                          type="text"
                          disabled={calcDis}
                          value={s18A0}
                          onChange={(e) => setS18A0(e.target.value)}
                          placeholder="hasil"
                          className="min-h-[44px] w-24 rounded-xl border-2 border-slate-300 bg-white px-2.5 text-center font-extrabold focus:border-sky-500 focus:outline-none disabled:bg-slate-100"
                        />
                        <span>liter</span>
                      </div>
                    )}
                    {k === 1 && (
                      <div className="flex flex-wrap items-center gap-2">
                        <span>7,5 − 3,0 =</span>
                        <input
                          type="text"
                          disabled={calcDis}
                          value={s18A1}
                          onChange={(e) => setS18A1(e.target.value)}
                          placeholder="hasil"
                          className="min-h-[44px] w-24 rounded-xl border-2 border-slate-300 bg-white px-2.5 text-center font-extrabold focus:border-sky-500 focus:outline-none disabled:bg-slate-100"
                        />
                        <span>liter</span>
                      </div>
                    )}
                    {k === 2 && (
                      <div className="flex flex-col gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span>Total bagian = 3 + 2 + 1 =</span>
                          <input
                            type="text"
                            disabled={calcDis}
                            value={s18N2}
                            onChange={(e) => setS18N2(e.target.value)}
                            placeholder="total bagian"
                            className="min-h-[42px] w-28 rounded-xl border-2 border-slate-300 bg-white px-2.5 text-center font-extrabold focus:border-sky-500 focus:outline-none disabled:bg-slate-100"
                          />
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span>Wilayah A (3 bagian) =</span>
                          <input
                            type="text"
                            disabled={calcDis}
                            value={s18A2}
                            onChange={(e) => setS18A2(e.target.value)}
                            placeholder="jus A"
                            className="min-h-[42px] w-24 rounded-xl border-2 border-slate-300 bg-white px-2.5 text-center font-extrabold focus:border-sky-500 focus:outline-none disabled:bg-slate-100"
                          />
                          <span>liter</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span>Wilayah B (2 bagian) =</span>
                          <input
                            type="text"
                            disabled={calcDis}
                            value={s18B2}
                            onChange={(e) => setS18B2(e.target.value)}
                            placeholder="jus B"
                            className="min-h-[42px] w-24 rounded-xl border-2 border-slate-300 bg-white px-2.5 text-center font-extrabold focus:border-sky-500 focus:outline-none disabled:bg-slate-100"
                          />
                          <span>liter</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span>Wilayah C (1 bagian) =</span>
                          <input
                            type="text"
                            disabled={calcDis}
                            value={s18C2}
                            onChange={(e) => setS18C2(e.target.value)}
                            placeholder="jus C"
                            className="min-h-[42px] w-24 rounded-xl border-2 border-slate-300 bg-white px-2.5 text-center font-extrabold focus:border-sky-500 focus:outline-none disabled:bg-slate-100"
                          />
                          <span>liter</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {k === s18K && s18Phase === 'reason' && !isLocked && (
                    <div className="mt-3 rounded-xl border border-amber-300 bg-white p-3">
                      <p className="text-xs font-extrabold text-amber-800 uppercase">
                        Tuliskan alasanmu
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-slate-900">{step.reason.q}</p>
                      <div className="mt-2 flex flex-col gap-1.5">
                        {step.reason.opts.map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            onClick={() => {
                              play('click');
                              setS18Reason(o.id);
                              setFeedback(null);
                            }}
                            className={`min-h-[44px] rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition-all ${
                              s18Reason === o.id
                                ? 'border-amber-500 bg-amber-50 text-amber-950'
                                : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-amber-300'
                            }`}
                          >
                            {o.t}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S19') {
      const mark = (k: string) => {
        const s = s19Status[k];
        if (!s) return null;
        return (
          <span className={s === 'ok' ? 'text-emerald-700' : 'text-rose-700'}>
            {s === 'ok' ? '✓ tepat' : '✕ perlu ditinjau'}
          </span>
        );
      };

      return (
        <div className="flex flex-col gap-3.5">
          <div className="rounded-2xl border border-sky-200 bg-sky-50/75 p-3">
            <p className="mb-1.5 text-xs font-extrabold text-sky-900 uppercase">
              Hasilmu dari S18
            </p>
            <CouncilBarSvg stage={3} />
          </div>

          {/* Cek jumlah */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-slate-900">
              <span>Cek jumlah</span>
              {mark('b1')}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-slate-800">
              <span>2,25 + 1,5 + 0,75 =</span>
              <input
                type="text"
                disabled={isLocked}
                value={v1Sum}
                onChange={(e) => {
                  setV1Sum(e.target.value);
                  setS19Status((p) => {
                    const n = { ...p };
                    delete n.b1;
                    return n;
                  });
                }}
                placeholder="hasil"
                className="min-h-[42px] w-24 rounded-xl border-2 border-slate-300 bg-white text-center font-extrabold"
              />
              <span>liter</span>
            </div>
            <p className="my-2 text-xs font-semibold text-slate-500">Hasil ini sama dengan…</p>
            <div className="flex flex-col gap-1.5">
              {V1OPTS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => {
                    play('click');
                    setV1Cmp(o.id);
                    setS19Status((p) => {
                      const n = { ...p };
                      delete n.b1;
                      return n;
                    });
                  }}
                  className={`min-h-[42px] rounded-xl border-2 px-3 py-1.5 text-left text-xs font-bold ${
                    v1Cmp === o.id
                      ? 'border-sky-500 bg-sky-50 text-sky-950'
                      : 'border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  {o.t}
                </button>
              ))}
            </div>
          </div>

          {/* Cek rasio */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-slate-900">
              <span>Cek rasio</span>
              {mark('b2')}
            </div>
            <p className="mb-2 text-xs font-semibold text-slate-600">
              Bagaimana kamu menunjukkan bahwa 2,25 : 1,5 : 0,75 sama dengan 3 : 2 : 1?
            </p>
            <div className="flex flex-col gap-1.5">
              {V2OPTS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => {
                    play('click');
                    setV2Opt(o.id);
                    setS19Status((p) => {
                      const n = { ...p };
                      delete n.b2;
                      return n;
                    });
                  }}
                  className={`min-h-[42px] rounded-xl border-2 px-3 py-1.5 text-left text-xs font-bold ${
                    v2Opt === o.id
                      ? 'border-sky-500 bg-sky-50 text-sky-950'
                      : 'border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  {o.t}
                </button>
              ))}
            </div>
          </div>

          {/* Cek konteks */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-slate-900">
              <span>Cek konteks</span>
              {mark('b3')}
            </div>
            <p className="mb-2 text-xs font-semibold text-slate-600">
              Pilih semua pernyataan yang benar.
            </p>
            <div className="flex flex-col gap-1.5">
              {V3.map((c) => {
                const checked = v3List.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={isLocked}
                    aria-pressed={checked}
                    onClick={() => {
                      play('click');
                      setV3List((prev) =>
                        prev.includes(c.id) ? prev.filter((x) => x !== c.id) : [...prev, c.id],
                      );
                      setS19Status((p) => {
                        const n = { ...p };
                        delete n.b3;
                        return n;
                      });
                    }}
                    className={`min-h-[42px] rounded-xl border-2 px-3 py-1.5 text-left text-xs font-bold ${
                      checked
                        ? 'border-sky-500 bg-sky-50 text-sky-950'
                        : 'border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    {checked ? '☑ ' : '☐ '}
                    {c.t}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kondisi lain */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-slate-900">
              <span>Kondisi lain: bagaimana jika total jus 9 L?</span>
              {mark('b4')}
            </div>
            <p className="mb-2 text-xs font-semibold text-slate-600">
              Jika total jus menjadi 9 L (bagian dipakai bersama dan rasio tetap), berapa liter yang
              diterima tiap wilayah?
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <span>A =</span>
                <input
                  type="text"
                  disabled={isLocked}
                  value={v4A}
                  onChange={(e) => setV4A(e.target.value)}
                  placeholder="jus A"
                  className="min-h-[40px] w-20 rounded-xl border-2 border-slate-300 bg-white text-center font-extrabold"
                />
                <span>L</span>
              </label>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <span>B =</span>
                <input
                  type="text"
                  disabled={isLocked}
                  value={v4B}
                  onChange={(e) => setV4B(e.target.value)}
                  placeholder="jus B"
                  className="min-h-[40px] w-20 rounded-xl border-2 border-slate-300 bg-white text-center font-extrabold"
                />
                <span>L</span>
              </label>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <span>C =</span>
                <input
                  type="text"
                  disabled={isLocked}
                  value={v4C}
                  onChange={(e) => setV4C(e.target.value)}
                  placeholder="jus C"
                  className="min-h-[40px] w-20 rounded-xl border-2 border-slate-300 bg-white text-center font-extrabold"
                />
                <span>L</span>
              </label>
            </div>
            <p className="my-2 text-xs font-semibold text-slate-600">
              Apakah strategimu masih berlaku?
            </p>
            <div className="flex flex-col gap-1.5">
              {V4OPTS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => {
                    play('click');
                    setV4Opt(o.id);
                    setS19Status((p) => {
                      const n = { ...p };
                      delete n.b4;
                      return n;
                    });
                  }}
                  className={`min-h-[42px] rounded-xl border-2 px-3 py-1.5 text-left text-xs font-bold ${
                    v4Opt === o.id
                      ? 'border-sky-500 bg-sky-50 text-sky-950'
                      : 'border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  {o.t}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // E6-S20
    return (
      <div className="flex flex-col gap-4">
        <div className="rounded-2xl border border-sky-200 bg-sky-50/75 p-3">
          <p className="mb-1.5 text-xs font-extrabold text-sky-900 uppercase">
            Format Presentasi Solusi · model solusimu
          </p>
          <CouncilBarSvg stage={3} />
        </div>

        {SEC20.map((sec, si) => (
          <fieldset
            key={sec.id}
            className="flex flex-col gap-1.5 rounded-2xl border border-slate-200 bg-slate-50/60 p-3"
          >
            <legend className="mb-1 flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-600 text-xs font-extrabold text-white">
                {si + 1}
              </span>
              <span>{sec.t}</span>
            </legend>
            {sec.opts.map((opt, oi) => {
              const on = s20Sec[sec.id] === oi;
              return (
                <button
                  key={oi}
                  type="button"
                  disabled={isLocked}
                  onClick={() => {
                    play('click');
                    setS20Sec((p) => ({ ...p, [sec.id]: oi }));
                    setFeedback(null);
                  }}
                  className={`min-h-[44px] rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition-all ${
                    isLocked && on
                      ? opt.lv === 2
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                        : 'border-amber-400 bg-amber-50 text-amber-950'
                      : on
                        ? 'border-sky-500 bg-sky-50 text-sky-950'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300'
                  }`}
                >
                  {opt.t}
                </button>
              );
            })}
          </fieldset>
        ))}

        <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-slate-50/60 p-3">
          <label htmlFor="e6-m4-concl" className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-600 text-xs font-extrabold text-white">
              7
            </span>
            <span>Kesimpulan / keputusan</span>
          </label>
          <p className="text-xs font-medium text-slate-600">
            Tuliskan jawaban akhirmu dengan kalimatmu sendiri: berapa liter jus yang diterima tiap
            wilayah?
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              'Jadi, wilayah A menerima…',
              'Wilayah B menerima … dan wilayah C menerima …',
              'Strategiku juga berlaku jika…',
            ].map((starter) => (
              <button
                key={starter}
                type="button"
                disabled={isLocked}
                onClick={() => {
                  play('click');
                  setS20Concl((prev) => (prev ? `${prev} ${starter}` : starter));
                }}
                className="min-h-[38px] rounded-xl border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-sky-900 hover:bg-sky-100"
              >
                {starter}
              </button>
            ))}
          </div>
          <textarea
            id="e6-m4-concl"
            rows={3}
            disabled={isLocked}
            value={s20Concl}
            onChange={(e) => {
              setS20Concl(e.target.value);
              setFeedback(null);
            }}
            placeholder="Tulis kesimpulanmu"
            className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE 6 · MISI 4 · DT 6.4 SYNTHESIZE"
      missionTitle="The Citadel of Integrated Thinking · Benteng Integrasi"
      missionSubtitle="Mengintegrasikan identifikasi informasi, pemodelan, penalaran beralasan, validasi empat sisi, dan presentasi solusi."
      stageLabel={scene.tag}
      stageTip={scene.stageHint}
      stageFooter={`Integrated Thinking Crown: ${litCrown} dari 5 permata menyala · Sentuh atau ketik`}
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1} dari ${SCENES.length} · Skor ${score}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      sceneIcon={scene.icon}
      kicker={scene.tag}
      title={finished ? 'Misi 4 Selesai!' : scene.title}
      description={
        finished
          ? 'Kamu menghubungkan konsep, menyusun model, bernalar, memvalidasi, lalu mempresentasikan solusi utuh.'
          : scene.ins
      }
      feedback={feedback}
      actionLabel={
        finished
          ? onGoToReflection
            ? 'Lanjut ke Refleksi Episode 6'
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
            title="Didactical Gate – Integrated Thinking Gate"
            items={GATE_ITEMS}
            passedIds={passed}
          />
        </div>
      }
    />
  );
}
