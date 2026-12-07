import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import { DidacticalGatePanel, NpcDialogCard, StackedFrac } from '../e3/FractionVisuals';
import {
  approxEq,
  BottleSvg,
  ConceptMapSvg,
  CrystalSvg,
  HintButtonPanel,
  JugSvg,
  MixedFrac,
  parseFlexNum,
} from './E06Visuals';
import { DragGhost, usePointerPlacement } from './usePointerPlacement';

interface E06M01MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
  onNextMission?: () => void;
}

const SCENES = [
  {
    id: 'E6-S01',
    tag: 'EXPLORE',
    speaker: 'Penjaga Nexus',
    avatar: '🔮',
    icon: '🧭',
    title: 'Jelajahi situasi multi-konsep',
    say: 'Selamat datang di Integration Nexus! Masalah ini menyimpan banyak kepingan informasi. Pilih yang benar-benar kamu butuhkan.',
    sayDone: 'Tepat. Menyaring informasi dulu membuat langkah berikutnya jauh lebih ringan.',
    ins: 'Baca masalahnya, lalu tandai semua kartu yang penting untuk menyelesaikannya: apa yang diketahui dan apa yang ditanyakan.',
    stageHint: 'Ketuk kartu yang penting',
    gate: 'info',
  },
  {
    id: 'E6-S02',
    tag: 'IDENTIFY',
    speaker: 'Penjaga Nexus',
    avatar: '🔮',
    icon: '🧩',
    title: 'Kenali konsepnya',
    say: 'Setiap tahap punya konsep yang cocok. Pasangkan konsep dengan tahap yang membutuhkannya.',
    sayDone: 'Perhatikan: pecahan, desimal, dan beberapa operasi hadir sekaligus dalam satu masalah.',
    ins: 'Pilih konsep matematika yang relevan untuk setiap tahap. Ketuk atau seret kartu ke kotak tahapnya.',
    stageHint: 'Pasangkan konsep ke tiap tahap',
    gate: 'concept',
  },
  {
    id: 'E6-S03',
    tag: 'BUILD',
    speaker: 'Penjaga Nexus',
    avatar: '🔮',
    icon: '🕸️',
    title: 'Bangun jaringan konsep',
    say: 'Sekarang susun urutannya. Hasil satu tahap akan menjadi bahan untuk tahap berikutnya.',
    sayDone: 'Peta konsepmu menyala. Semua konsep kini punya tempat dalam satu alur.',
    ins: 'Susun hubungan antar-konsep dalam alur penyelesaian. Ketuk atau seret kartu tahap ke nomor urutnya.',
    stageHint: 'Susun urutan tahap',
    gate: 'network',
  },
  {
    id: 'E6-S04',
    tag: 'SOLVE',
    speaker: 'Penjaga Nexus',
    avatar: '🔮',
    icon: '⚗️',
    title: 'Selesaikan rantai yang terhubung',
    say: 'Saatnya menghitung sepanjang rantai yang sudah kamu susun. Periksa tiap tahap sebelum lanjut.',
    sayDone: 'Rantaimu utuh. Enam botol penuh, dan setiap angkanya punya asal-usul.',
    ins: 'Selesaikan perhitungan sesuai alur. Isi kotak yang menyala, lalu periksa. Kamu bisa merevisi jawaban sampai benar.',
    stageHint: 'Hitung tahap demi tahap',
    gate: 'integrated',
  },
  {
    id: 'E6-S05',
    tag: 'REFLECT',
    speaker: 'Penjaga Nexus',
    avatar: '🔮',
    icon: '💎',
    title: 'Refleksi Misi 1',
    say: 'Misi hampir selesai. Ceritakan bagaimana konsep-konsep tadi bekerja bersama.',
    sayDone: 'Terima kasih sudah merefleksikannya. Kristal integrasi kini milikmu.',
    ins: 'Jawab pertanyaan refleksi berikut. Tidak ada jawaban yang menghakimi; tuliskan yang benar-benar kamu pikirkan.',
    stageHint: 'Jawab tiga pertanyaan refleksi',
    gate: null,
  },
] as const;

const GATE_ITEMS = [
  { id: 'info', text: 'Menyaring informasi penting & tujuan' },
  { id: 'concept', text: 'Mengenali konsep yang bekerja bersama' },
  { id: 'network', text: 'Menyusun jaringan & urutan konsep' },
  { id: 'integrated', text: 'Menyelesaikan rantai perhitungan terpadu' },
] as const;

const INFO_CARDS = [
  { id: 'total', ok: true, text: 'Total jus: 4½ liter', clue: 'jumlah jus yang tersedia di awal' },
  { id: 'warna', ok: false, text: 'Warna jus: oranye', clue: '' },
  { id: 'bagian', ok: true, text: 'Bagian yang digunakan: 2/3 dari total', clue: 'bagian jus yang dipakai untuk kegiatan' },
  { id: 'sisa', ok: true, text: 'Sisa jus akan dituntaskan (dibotolkan)', clue: 'jus yang masih tersisa' },
  { id: 'bentuk', ok: false, text: 'Botol berbentuk silinder', clue: '' },
  { id: 'botol', ok: true, text: 'Ukuran satu botol: 0,25 liter', clue: 'ukuran satu botol' },
  { id: 'target', ok: true, text: 'Yang ditanyakan: banyak botol penuh', clue: 'pertanyaan akhir pada soal' },
] as const;

const STEPS2 = [
  { id: 'a', ans: 'kali' },
  { id: 'b', ans: 'kurang' },
  { id: 'c', ans: 'konversi' },
  { id: 'd', ans: 'bagi' },
] as const;

const CONCEPTS = [
  { id: 'bagi', t: 'Pembagian (pengukuran)' },
  { id: 'tambah', t: 'Penjumlahan pecahan' },
  { id: 'kali', t: 'Perkalian pecahan' },
  { id: 'konversi', t: 'Konversi representasi' },
  { id: 'kurang', t: 'Pengurangan pecahan' },
] as const;

const NODES = [
  { id: 'n1', label: 'Total jus 4½ L', sub: 'bahan awal' },
  { id: 'n2', label: 'Kalikan dengan 2/3', sub: 'hasilnya: jus yang digunakan' },
  { id: 'n3', label: 'Kurangkan dari total', sub: 'hasilnya: sisa jus' },
  { id: 'n4', label: 'Ubah sisa ke desimal', sub: 'agar sebentuk dengan ukuran botol' },
  { id: 'n5', label: 'Bagi dengan 0,25', sub: 'hasilnya: banyak botol' },
] as const;

const FLOW = ['s1', 's2', 's3', 's4', 's5'].map((id, i) => ({ id, ans: `n${i + 1}` }));
const POOL3 = ['n3', 'n5', 'n1', 'n4', 'n2'] as const;
const REL_LABELS = [
  'total menjadi bahan yang dikalikan',
  'jus yang digunakan menjadi pengurang',
  'sisa disamakan bentuknya dengan ukuran botol',
  'sisa menjadi bilangan yang dibagi',
];

const STEP_HINTS = [
  'Untuk pecahan campuran: bilangan bulat × penyebut, tambah pembilang, penyebut tetap. Untuk 4½ itu (4 × 2 + 1) / 2.',
  'Kalikan pembilang dengan pembilang dan penyebut dengan penyebut: (2 × 9) / (3 × 2), lalu sederhanakan.',
  'Sisa = total − yang digunakan, yaitu 9/2 − 3. Samakan penyebutnya: 3 = 6/2.',
  '0,25 L = ¼ L, jadi 1 liter memuat 4 botol. Lanjutkan untuk 1,5 liter.',
];

const Q1 = {
  p: 'Mengapa masalah ini tidak cukup diselesaikan dengan satu operasi?',
  o: [
    {
      id: 'a',
      lv: 2,
      t: 'Ada beberapa pertanyaan kecil yang berurutan (jumlah terpakai, sisa, banyak botol), dan tiap pertanyaan butuh konsep yang berbeda.',
    },
    { id: 'b', lv: 1, t: 'Karena ada pecahan dan desimal sekaligus, jadi harus diubah dulu.' },
    { id: 'c', lv: 0, t: 'Karena soalnya panjang dan angkanya banyak.' },
  ],
} as const;

const Q2 = {
  p: 'Bagaimana hasil dari satu tahap menjadi informasi untuk tahap berikutnya?',
  o: [
    {
      id: 'a',
      lv: 2,
      t: 'Hasil tahap sebelumnya menjadi bahan tahap berikutnya, misalnya jus yang digunakan menjadi pengurang untuk mencari sisa, jadi urutannya tidak boleh tertukar.',
    },
    { id: 'b', lv: 1, t: 'Hasilnya dicatat saja, lalu angkanya dipakai lagi di akhir.' },
    { id: 'c', lv: 0, t: 'Tiap tahap berdiri sendiri, hasilnya tidak saling berhubungan.' },
  ],
} as const;

const KW = [
  'hasil',
  'tahap',
  'konsep',
  'pecahan',
  'desimal',
  'kali',
  'bagi',
  'kurang',
  'urut',
  'hubung',
  'terkait',
  'saling',
  'masukan',
  'langkah',
  'operasi',
];

function q3Level(t: string): 0 | 1 | 2 {
  const s = t.toLowerCase();
  const kw = KW.filter((k) => s.includes(k)).length;
  if (s.trim().length >= 40 && kw >= 3) return 2;
  if (s.trim().length >= 15 && kw >= 1) return 1;
  return 0;
}

export function E06M01Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
  onNextMission,
}: E06M01MissionProps) {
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

  // S01
  const [s01Sel, setS01Sel] = useState<Set<string>>(() => new Set());

  // S02
  const [s02Place, setS02Place] = useState<Record<string, string>>({});
  const [s02Status, setS02Status] = useState<Record<string, 'ok' | 'bad'>>({});

  // S03
  const [s03Place, setS03Place] = useState<Record<string, string>>({});
  const [s03Status, setS03Status] = useState<Record<string, 'ok' | 'bad'>>({});

  // S04
  const [s04Step, setS04Step] = useState(0);
  const [s04Vals, setS04Vals] = useState<[string, string, string, string, string]>(['', '', '', '', '']);
  // [s0_a, s0_b, s1_a, s2_a, s3_a]

  // S05
  const [s05Q1, setS05Q1] = useState('');
  const [s05Q2, setS05Q2] = useState('');
  const [s05Q3, setS05Q3] = useState('');
  const [s05Tries, setS05Tries] = useState(0);
  const [reflLevelLabel, setReflLevelLabel] = useState('-');

  const scene = SCENES[sceneIndex];
  const isLocked = mode === 'next' || finished;

  const p02 = usePointerPlacement({
    locked: isLocked || scene.id !== 'E6-S02',
    place: s02Place,
    onPlace: (slot, itemId) => {
      play('snap');
      setS02Place((prev) => {
        const next: Record<string, string> = {};
        Object.entries(prev).forEach(([k, v]) => {
          if (v !== itemId) next[k] = v;
        });
        next[slot] = itemId;
        return next;
      });
      setS02Status({});
      setFeedback(null);
    },
    onUnplace: (itemId) => {
      play('click');
      setS02Place((prev) => {
        const next: Record<string, string> = {};
        Object.entries(prev).forEach(([k, v]) => {
          if (v !== itemId) next[k] = v;
        });
        return next;
      });
      setS02Status({});
    },
    onSelectChange: () => play('click'),
  });

  const p03 = usePointerPlacement({
    locked: isLocked || scene.id !== 'E6-S03',
    place: s03Place,
    onPlace: (slot, itemId) => {
      play('snap');
      setS03Place((prev) => {
        const next: Record<string, string> = {};
        Object.entries(prev).forEach(([k, v]) => {
          if (v !== itemId) next[k] = v;
        });
        next[slot] = itemId;
        return next;
      });
      setS03Status({});
      setFeedback(null);
    },
    onUnplace: (itemId) => {
      play('click');
      setS03Place((prev) => {
        const next: Record<string, string> = {};
        Object.entries(prev).forEach(([k, v]) => {
          if (v !== itemId) next[k] = v;
        });
        return next;
      });
      setS03Status({});
    },
    onSelectChange: () => play('click'),
  });

  const getSceneHint = (level: number): string => {
    if (scene.id === 'E6-S01') {
      if (level < 2) {
        return 'Apa saja informasi yang kamu ketahui, dan apa yang ditanyakan? Coba pisahkan keduanya.';
      }
      const missing = INFO_CARDS.find((c) => c.ok && !s01Sel.has(c.id));
      if (missing) return `Ada informasi tentang ${missing.clue} yang belum kamu tandai.`;
      return 'Cek kartu yang kamu pilih: apakah warna atau bentuk botol mengubah hasil hitungan?';
    }
    if (scene.id === 'E6-S02') {
      if (level < 2) {
        return 'Untuk tiap tahap, tanyakan: operasinya menggabungkan, mengambil, mengubah bentuk, atau memuat berulang?';
      }
      return '"2/3 dari 4½" berarti dikali. "Berapa kali 0,25 muat di sisa?" adalah pembagian. "Sisa" berarti mengambil bagian yang sudah dipakai.';
    }
    if (scene.id === 'E6-S03') {
      if (level < 2) {
        return 'Hubungkan setiap tahap: hasil apa yang menjadi bahan untuk tahap berikutnya?';
      }
      return 'Mulai dari bahan awal. Sebelum bisa mencari sisa, kamu harus tahu dulu berapa jus yang sudah digunakan. Botol baru bisa dihitung setelah sisa diketahui.';
    }
    if (scene.id === 'E6-S04') {
      if (level < 2) {
        return 'Hasil tahap sebelumnya adalah bahan tahap ini. Apa yang sudah kamu punya sekarang, dan operasi apa yang menghubungkannya?';
      }
      return STEP_HINTS[Math.min(s04Step, 3)];
    }
    if (level < 2) {
      return 'Coba tuliskan dengan kata-katamu sendiri: bagaimana beberapa konsep bekerja bersama dalam masalah ini?';
    }
    return 'Sebut dua konsep (misalnya perkalian pecahan dan pembagian), lalu jelaskan hasil mana yang dipakai di tahap berikutnya.';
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
      customPts ??
      Math.max(
        8,
        20 - (scene.id === 'E6-S04' ? 2 : 4) * wrongCount - 2 * Math.min(hintCount, 2),
      );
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
          `Nexus Koneksi Matematis selesai dengan skor ${score}/100 (Refleksi: ${reflLevelLabel}). Siswa menyaring informasi, mengenali konsep perkalian–pengurangan–konversi–pembagian, menyusun jaringan alur, dan menyelesaikan masalah 4½ L jus menjadi 6 botol 0,25 L.`,
          [
            'Menyaring informasi relevan dari masalah kontekstual multi-konsep',
            'Menghubungkan konsep perkalian, pengurangan, konversi, dan pembagian dalam satu alur berurutan',
            'Menyelesaikan rantai perhitungan multi-tahap (4½ L → 3 L terpakai → 1,5 L sisa → 6 botol)',
          ],
        );
      }
      return;
    }

    if (scene.id === 'E6-S01') {
      if (s01Sel.size === 0) {
        recordFail('Tandai dulu kartu yang menurutmu penting, lalu periksa.', [], [], false);
        return;
      }
      let good = 0;
      let bad = 0;
      INFO_CARDS.forEach((c) => {
        if (s01Sel.has(c.id)) {
          if (c.ok) good++;
          else bad++;
        }
      });
      const miss = 5 - good;
      if (miss === 0 && bad === 0) {
        passScene(
          'Informasi lengkap! Kamu menemukan lima kepingan penting: total, bagian yang digunakan, sisa, ukuran botol, dan yang ditanyakan. Dua kartu lain tidak memengaruhi hitungan.',
        );
        return;
      }
      let text = `Kamu menemukan ${good} dari 5 informasi penting.`;
      if (bad) text += ` ${bad} kartu yang kamu pilih tidak memengaruhi hasil hitungan.`;
      if (miss) text += ' Masih ada yang terlewat.';
      text += ' Kamu boleh mengubah pilihan dan mencoba lagi.';
      recordFail(text, Array.from(s01Sel));
      return;
    }

    if (scene.id === 'E6-S02') {
      const placedCount = Object.keys(s02Place).length;
      if (placedCount < 4) {
        recordFail(
          placedCount > 0
            ? 'Masih ada tahap tanpa konsep. Pasangkan keempatnya, lalu periksa.'
            : 'Ketuk atau seret kartu konsep ke kotak tahap yang cocok.',
          Object.values(s02Place),
          [],
          false,
        );
        return;
      }
      const nextStatus: Record<string, 'ok' | 'bad'> = {};
      let ok = 0;
      STEPS2.forEach((s) => {
        const g = s02Place[s.id] === s.ans;
        nextStatus[s.id] = g ? 'ok' : 'bad';
        if (g) ok++;
      });
      setS02Status(nextStatus);
      if (ok === 4) {
        passScene(
          'Keempat konsep tepat! Perkalian, pengurangan, konversi, dan pembagian bekerja bersama. Tidak ada satu operasi pun yang cukup sendirian.',
        );
        return;
      }
      const usedAdd = Object.values(s02Place).includes('tambah');
      recordFail(
        usedAdd
          ? `${ok} dari 4 pasangan tepat. Kartu Penjumlahan pecahan dipakai di salah satu tahap. Cek: adakah tahap yang benar-benar menggabungkan dua jumlah?`
          : `${ok} dari 4 pasangan tepat. Tinjau pasangan yang bertanda ✕. Tanyakan: tahap ini menggabungkan, mengambil bagian, mengubah bentuk, atau memuat berulang?`,
        STEPS2.map((s) => `${s.id}:${s02Place[s.id]}`),
      );
      return;
    }

    if (scene.id === 'E6-S03') {
      const placedCount = Object.keys(s03Place).length;
      if (placedCount < 5) {
        recordFail(
          'Isi kelima tahap dulu, lalu periksa. Kartu boleh dipindah kapan saja.',
          Object.values(s03Place),
          [],
          false,
        );
        return;
      }
      const nextStatus: Record<string, 'ok' | 'bad'> = {};
      let ok = 0;
      FLOW.forEach((s) => {
        const g = s03Place[s.id] === s.ans;
        nextStatus[s.id] = g ? 'ok' : 'bad';
        if (g) ok++;
      });
      setS03Status(nextStatus);
      if (ok === 5) {
        passScene(
          'Alur terhubung! Setiap hasil menjadi bahan tahap berikutnya, jadi urutannya memang tidak bisa tertukar.',
        );
        return;
      }
      const firstBadIdx = FLOW.findIndex((s) => nextStatus[s.id] === 'bad') + 1;
      recordFail(
        `${ok} dari 5 tahap sudah tepat. Tahap ${firstBadIdx} perlu ditinjau lagi. Tanyakan: hasil apa yang menjadi bahan di tahap ini, dan dari tahap mana datangnya?`,
        FLOW.map((s) => `${s.id}:${s03Place[s.id]}`),
      );
      return;
    }

    if (scene.id === 'E6-S04') {
      const k = s04Step;
      if (k === 0) {
        const aRaw = s04Vals[0].trim();
        const bRaw = s04Vals[1].trim();
        if (!aRaw || !bRaw) {
          recordFail('Ketik hasilnya pada kotak yang menyala, lalu periksa.', [], [], false);
          return;
        }
        const p = parseFlexNum(aRaw);
        const q = parseFlexNum(bRaw);
        if (Number.isNaN(p) || Number.isNaN(q) || q === 0) {
          recordFail('Tulis jawaban sebagai bilangan, misalnya 2,5 atau 5/2.', [], [], false);
          return;
        }
        if (approxEq(p / q, 4.5)) {
          play('correct');
          setS04Step(1);
          setFeedback({
            message:
              p === 9 && q === 2
                ? 'Tahap 1 benar! 4 × 2 + 1 = 9, penyebut tetap 2. Jadi 4½ = 9/2. Lanjut ke tahap 2.'
                : 'Tahap 1 benar! Nilainya sama dengan 4½. Bentuk paling sederhananya adalah 9/2. Lanjut ke tahap 2.',
            isSuccess: true,
          });
          return;
        }
        const msg =
          p === 8 && q === 2
            ? '8/2 sama dengan 4, jadi ½ yang menempel pada 4 belum terhitung. Coba: bilangan bulat × penyebut, lalu tambahkan pembilang.'
            : STEP_HINTS[0];
        recordFail(msg, [], [{ label: '4½ =', value: `${aRaw}/${bRaw}` }]);
        return;
      }

      const idxMap = [0, 2, 3, 4];
      const valRaw = s04Vals[idxMap[k]].trim();
      if (!valRaw) {
        recordFail('Ketik hasilnya pada kotak yang menyala, lalu periksa.', [], [], false);
        return;
      }
      const x = parseFlexNum(valRaw);
      if (Number.isNaN(x)) {
        recordFail('Tulis jawaban sebagai bilangan, misalnya 2,5 atau 5/2.', [], [], false);
        return;
      }
      const target = [0, 3, 1.5, 6][k];
      if (approxEq(x, target)) {
        if (k === 3) {
          setS04Step(4);
          passScene(
            'Tahap 4 benar: 6 botol penuh! 1,5 ÷ 0,25 = 6. Sisa jus cukup untuk 6 botol penuh.',
          );
        } else {
          play('correct');
          setS04Step(k + 1);
          const passMsg =
            k === 1
              ? 'Tahap 2 benar: Dua pertiga dari 4½ liter = 3 liter jus digunakan. Hasil ini menjadi pengurang di tahap berikutnya. Lanjut ke tahap 3.'
              : 'Tahap 3 benar: Sisanya 1,5 liter (sama dengan 3/2). Hasil ini menjadi bilangan yang dibagi. Lanjut ke tahap 4.';
          setFeedback({ message: passMsg, isSuccess: true });
        }
        return;
      }

      let msg = STEP_HINTS[k];
      if (k === 1) {
        if (approxEq(x, 6.75)) {
          msg = 'Dua pertiga dari 4½ berarti dikali 2/3. Kamu tampaknya memakai 3/2.';
        } else if (approxEq(x, 1.5)) {
          msg = 'Hasil itu sama dengan 4½ ÷ 3. "Dua pertiga dari" berarti bagi 3 lalu kali 2.';
        }
      } else if (k === 2) {
        if (approxEq(x, 7.5)) {
          msg = 'Itu hasil menjumlahkan. "Sisa" berarti total dikurangi bagian yang sudah digunakan.';
        } else if (approxEq(x, 3)) {
          msg = '3 liter adalah jus yang digunakan. Sisa = total − yang digunakan.';
        }
      } else if (k === 3) {
        if (approxEq(x, 0.375)) {
          msg = 'Kamu mengalikan. Pertanyaannya: berapa kali 0,25 muat di dalam 1,5? Itu pembagian.';
        } else if (approxEq(x, 4) || approxEq(x, 5)) {
          msg = 'Hampir. Satu liter memuat berapa botol 0,25 L? Lalu bagaimana dengan 1,5 liter?';
        }
      }
      recordFail(`Tahap ${k + 1} belum tepat. ${msg}`, [], [
        { label: `Tahap ${k + 1}`, value: valRaw },
      ]);
      return;
    }

    // E6-S05
    if (!s05Q1 || !s05Q2 || s05Q3.trim().length < 10) {
      recordFail(
        'Pilih satu jawaban untuk pertanyaan 1 dan 2, lalu tulis beberapa kata untuk pertanyaan 3.',
        [],
        [],
        false,
      );
      return;
    }
    const l1 = Q1.o.find((o) => o.id === s05Q1)?.lv ?? 0;
    const l2 = Q2.o.find((o) => o.id === s05Q2)?.lv ?? 0;
    const l3 = q3Level(s05Q3);
    const sum = l1 + l2 + l3;
    const level: 0 | 1 | 2 = sum >= 5 ? 2 : sum >= 3 ? 1 : 0;
    if (level === 0 && s05Tries === 0) {
      setS05Tries(1);
      recordFail(
        'Coba tuliskan dengan kata-katamu sendiri: bagaimana beberapa konsep bekerja bersama dalam masalah ini? Sebut dua konsep dan hubungan antar-tahapnya. Kamu boleh mengubah jawaban.',
        [s05Q1, s05Q2],
        [{ label: 'Refleksi', value: s05Q3.trim() }],
        false,
      );
      return;
    }
    const lvlNames = ['umum', 'singkat', 'lengkap'] as const;
    setReflLevelLabel(lvlNames[level]);
    const pts = { 2: 20, 1: 15, 0: 10 }[level];
    const msgs = [
      'Refleksi tercatat. Terima kasih sudah mencoba merumuskannya. Di misi berikutnya, coba sebut konsep dan hubungan antar-tahapnya secara lebih spesifik.',
      'Refleksi yang baik! Kamu sudah menangkap satu aspek penting. Lain kali, tambahkan bagaimana hasil satu tahap dipakai oleh tahap berikutnya.',
      'Refleksi lengkap dan bermakna! Kamu menjelaskan mengapa beberapa konsep dibutuhkan dan bagaimana hasil tiap tahap saling terhubung. Itulah inti berpikir terpadu.',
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
    setS01Sel(new Set());
    setS02Place({});
    setS02Status({});
    setS03Place({});
    setS03Status({});
    setS04Step(0);
    setS04Vals(['', '', '', '', '']);
    setS05Q1('');
    setS05Q2('');
    setS05Q3('');
    setS05Tries(0);
    setReflLevelLabel('-');
  };

  const litCrystal = mode === 'next' ? sceneIndex + 1 : sceneIndex;

  const renderStage = () => {
    if (finished) {
      const stars = score >= 85 ? 3 : score >= 65 ? 2 : 1;
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-amber-50 p-6 text-center">
          <CrystalSvg lit={5} size={96} />
          <h3 className="font-display text-2xl font-extrabold text-slate-900">
            Misi 1 Tuntas · Integration Crystal Didapat!
          </h3>
          <div className="text-2xl tracking-wider text-amber-500" aria-label={`${stars} dari 3 bintang`}>
            {'★'.repeat(stars)}
            <span className="text-slate-300">{'★'.repeat(3 - stars)}</span>
          </div>
          <p className="max-w-lg text-sm leading-relaxed text-slate-700">
            Kamu mengoordinasikan pecahan, desimal, operasi, dan konteks dalam satu rantai. Itu inti
            berpikir terpadu.
          </p>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-emerald-300 bg-white px-5 py-2.5 text-base font-extrabold text-emerald-800 shadow-xs">
            <Sparkles className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <span>Skor: {score} / 100 · Refleksi: {reflLevelLabel}</span>
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S01') {
      return (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50/75 p-4 sm:flex-row">
            <JugSvg remain={4.5} caption="4½ L" label="Kendi berisi 4½ liter jus" />
            <div className="flex flex-col gap-2 text-sm leading-relaxed text-slate-800">
              <p className="font-semibold">
                Di pos kegiatan, tersedia <MixedFrac w={4} n={1} d={2} /> liter jus. Sebanyak{' '}
                <StackedFrac n={2} d={3} size="sm" /> dari jus tersebut digunakan untuk kegiatan,
                sisa jus akan dituntaskan. Berapa botol penuh yang dapat dibuat dari sisa jus?
              </p>
              <span className="inline-flex w-fit items-center rounded-xl border border-amber-300 bg-white px-3 py-1 text-xs font-extrabold text-amber-900">
                Botol 0,25 L
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-extrabold text-slate-600 uppercase">
            <span>Kartu informasi · ketuk untuk menandai yang penting</span>
            <span className="text-emerald-700">Ditandai: {s01Sel.size} kartu</span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {INFO_CARDS.map((card) => {
              const on = s01Sel.has(card.id);
              return (
                <button
                  key={card.id}
                  type="button"
                  disabled={isLocked}
                  aria-pressed={on}
                  onClick={() => {
                    play('click');
                    setFeedback(null);
                    setS01Sel((prev) => {
                      const next = new Set(prev);
                      if (next.has(card.id)) next.delete(card.id);
                      else next.add(card.id);
                      return next;
                    });
                  }}
                  className={`min-h-[52px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all ${
                    isLocked
                      ? card.ok
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                        : 'border-slate-200 bg-slate-100 text-slate-400 opacity-60'
                      : on
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-300'
                  }`}
                >
                  {card.text}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S02') {
      const placedIds = Object.values(s02Place);
      const pool = CONCEPTS.filter((c) => !placedIds.includes(c.id));

      return (
        <div className="flex flex-col gap-4">
          <DragGhost dragItem={p02.dragItem} />
          <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">
            Tahap penyelesaian · satu konsep untuk tiap tahap
          </p>

          <div className="flex flex-col gap-2.5">
            {STEPS2.map((step, i) => {
              const placed = s02Place[step.id]
                ? CONCEPTS.find((c) => c.id === s02Place[step.id])
                : null;
              const stt = s02Status[step.id];
              const isHover = p02.hoverSlot === step.id;
              return (
                <div
                  key={step.id}
                  className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-2.5 text-sm font-bold text-slate-800">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-extrabold text-white">
                      {i + 1}
                    </span>
                    <span>
                      {step.id === 'a' ? (
                        <>
                          Menentukan jumlah jus yang digunakan (<StackedFrac n={2} d={3} size="sm" />{' '}
                          dari <MixedFrac w={4} n={1} d={2} />)
                        </>
                      ) : step.id === 'b' ? (
                        'Menentukan sisa jus'
                      ) : step.id === 'c' ? (
                        'Mengubah ke bentuk desimal (jika perlu)'
                      ) : (
                        'Menentukan banyak botol (0,25 liter setiap botol)'
                      )}
                    </span>
                  </div>

                  <button
                    type="button"
                    data-drop-slot={step.id}
                    disabled={isLocked}
                    onPointerDown={(e) => {
                      if (placed) p02.startItemPointer(placed.id, placed.t, e, step.id);
                    }}
                    onClick={() => p02.handleSlotTap(step.id)}
                    className={`min-h-[46px] w-full sm:w-auto sm:min-w-[200px] touch-none select-none rounded-xl border-2 px-3.5 py-2 text-center text-xs font-extrabold transition-all sm:text-sm ${
                      stt === 'ok'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                        : stt === 'bad'
                          ? 'border-rose-400 bg-rose-50 text-rose-900'
                          : isHover
                            ? 'border-emerald-500 bg-emerald-100 text-emerald-950 ring-2 ring-emerald-300'
                            : placed
                              ? 'border-sky-400 bg-white text-slate-900 shadow-xs'
                              : p02.selectedItem
                                ? 'border-dashed border-emerald-400 bg-emerald-50/60 text-emerald-800'
                                : 'border-dashed border-slate-300 bg-white text-slate-500'
                    }`}
                  >
                    {placed
                      ? `${placed.t}${stt === 'ok' ? ' ✓' : stt === 'bad' ? ' ✕' : ''}`
                      : 'Letakkan konsep di sini'}
                  </button>
                </div>
              );
            })}
          </div>

          <div
            data-drop-pool="true"
            className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-3"
          >
            {pool.length > 0 ? (
              pool.map((c) => {
                const isSel = p02.selectedItem === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={isLocked}
                    onPointerDown={(e) => p02.startItemPointer(c.id, c.t, e)}
                    onClick={() => p02.handleItemTap(c.id)}
                    className={`min-h-[44px] touch-none select-none rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                      isSel
                        ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                        : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-emerald-400'
                    }`}
                  >
                    {c.t}
                  </button>
                );
              })
            ) : (
              <span className="text-xs font-medium text-slate-500">
                Semua kartu sudah dipasang. Ketuk sebuah kotak untuk melepas kartunya.
              </span>
            )}
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S03') {
      const placedIds = Object.values(s03Place);
      const pool = POOL3.filter((id) => !placedIds.includes(id)).map(
        (id) => NODES.find((n) => n.id === id)!,
      );

      return (
        <div className="flex flex-col gap-4">
          <DragGhost dragItem={p03.dragItem} />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">
                Alur penyelesaian
              </p>
              {FLOW.map((slot, i) => {
                const node = s03Place[slot.id]
                  ? NODES.find((n) => n.id === s03Place[slot.id])
                  : null;
                const stt = s03Status[slot.id];
                const isHover = p03.hoverSlot === slot.id;
                return (
                  <div key={slot.id} className="flex flex-col items-stretch">
                    <button
                      type="button"
                      data-drop-slot={slot.id}
                      disabled={isLocked}
                      onPointerDown={(e) => {
                        if (node) p03.startItemPointer(node.id, node.label, e, slot.id);
                      }}
                      onClick={() => p03.handleSlotTap(slot.id)}
                      className={`min-h-[54px] touch-none select-none rounded-2xl border-2 px-3.5 py-2 text-left transition-all ${
                        stt === 'ok'
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                          : stt === 'bad'
                            ? 'border-rose-400 bg-rose-50 text-rose-900'
                            : isHover
                              ? 'border-emerald-500 bg-emerald-100 ring-2 ring-emerald-300'
                              : node
                                ? 'border-sky-400 bg-white text-slate-900 shadow-xs'
                                : p03.selectedItem
                                  ? 'border-dashed border-emerald-400 bg-emerald-50/60 text-emerald-800'
                                  : 'border-dashed border-slate-300 bg-slate-50 text-slate-500'
                      }`}
                    >
                      {node ? (
                        <div>
                          <div className="text-sm font-extrabold">
                            {node.label}
                            {stt === 'ok' ? ' ✓' : stt === 'bad' ? ' ✕' : ''}
                          </div>
                          <div className="text-[11px] font-semibold text-slate-600">{node.sub}</div>
                        </div>
                      ) : (
                        <span className="text-xs font-bold">Tahap {i + 1}: letakkan kartu</span>
                      )}
                    </button>
                    {i < 4 && (
                      <div className="py-1 text-center text-[11px] font-bold text-slate-500">
                        ↓ {isLocked ? REL_LABELS[i] : ''}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col gap-3">
              <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">
                Kartu tahap
              </p>
              <div
                data-drop-pool="true"
                className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-3"
              >
                {pool.length > 0 ? (
                  pool.map((node) => {
                    const isSel = p03.selectedItem === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        disabled={isLocked}
                        onPointerDown={(e) => p03.startItemPointer(node.id, node.label, e)}
                        onClick={() => p03.handleItemTap(node.id)}
                        className={`min-h-[48px] touch-none select-none rounded-xl border-2 px-3 py-2 text-left transition-all ${
                          isSel
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-emerald-400'
                        }`}
                      >
                        <div className="text-xs font-extrabold sm:text-sm">{node.label}</div>
                        <div
                          className={`text-[11px] font-semibold ${
                            isSel ? 'text-emerald-100' : 'text-slate-500'
                          }`}
                        >
                          {node.sub}
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <span className="text-xs font-medium text-slate-500">
                    Semua kartu sudah dipasang.
                  </span>
                )}
              </div>

              <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">
                Peta konsep
              </p>
              <div className="flex justify-center rounded-2xl border border-slate-200 bg-slate-50/70 p-2">
                <ConceptMapSvg active={isLocked} />
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S04') {
      const used = s04Step >= 2;
      const fin = s04Step >= 4;
      const cap = s04Step >= 3 ? 'sisa 1,5 L' : used ? 'terpakai 3 L' : '4½ L';
      const stepTitles = [
        'Ubah pecahan campuran',
        'Jus yang digunakan',
        'Sisa jus',
        'Banyak botol',
      ];

      const updateVal = (idx: number, val: string) => {
        setS04Vals((prev) => {
          const next = [...prev] as [string, string, string, string, string];
          next[idx] = val;
          return next;
        });
        setFeedback(null);
      };

      return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="flex flex-col gap-2.5 md:col-span-7">
            <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">
              Rantai perhitungan · satu tahap, lalu periksa
            </p>
            {stepTitles.map((stTitle, k) => {
              const state = isLocked || k < s04Step ? 'done' : k === s04Step ? 'now' : 'wait';
              const dis = state !== 'now';
              return (
                <div
                  key={stTitle}
                  className={`rounded-2xl border-2 p-3 transition-all ${
                    state === 'done'
                      ? 'border-emerald-300 bg-emerald-50/75'
                      : state === 'now'
                        ? 'border-amber-400 bg-amber-50/70 shadow-xs'
                        : 'border-slate-200 bg-slate-50/60 opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-xs font-extrabold text-white">
                        {k + 1}
                      </span>
                      <span className="text-sm font-extrabold text-slate-900">{stTitle}</span>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-slate-700">
                      {state === 'done' ? 'Benar ✓' : state === 'now' ? 'Sekarang' : 'Terkunci'}
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm font-bold text-slate-800">
                    {k === 0 && (
                      <>
                        <MixedFrac w={4} n={1} d={2} />
                        <span>=</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          disabled={dis}
                          value={s04Vals[0]}
                          onChange={(e) => updateVal(0, e.target.value)}
                          placeholder="pembilang"
                          aria-label="Pembilang"
                          className="min-h-[44px] w-24 rounded-xl border-2 border-slate-300 bg-white px-2.5 text-center text-sm font-extrabold text-slate-900 focus:border-emerald-500 focus:outline-none disabled:bg-slate-100"
                        />
                        <span className="text-lg font-extrabold">/</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          disabled={dis}
                          value={s04Vals[1]}
                          onChange={(e) => updateVal(1, e.target.value)}
                          placeholder="penyebut"
                          aria-label="Penyebut"
                          className="min-h-[44px] w-24 rounded-xl border-2 border-slate-300 bg-white px-2.5 text-center text-sm font-extrabold text-slate-900 focus:border-emerald-500 focus:outline-none disabled:bg-slate-100"
                        />
                      </>
                    )}
                    {k === 1 && (
                      <>
                        <StackedFrac n={2} d={3} size="sm" />
                        <span>×</span>
                        <StackedFrac n={9} d={2} size="sm" />
                        <span>=</span>
                        <input
                          type="text"
                          disabled={dis}
                          value={s04Vals[2]}
                          onChange={(e) => updateVal(2, e.target.value)}
                          placeholder="hasil"
                          aria-label="Jus yang digunakan"
                          className="min-h-[44px] w-24 rounded-xl border-2 border-slate-300 bg-white px-2.5 text-center text-sm font-extrabold text-slate-900 focus:border-emerald-500 focus:outline-none disabled:bg-slate-100"
                        />
                        <span>liter</span>
                      </>
                    )}
                    {k === 2 && (
                      <>
                        <StackedFrac n={9} d={2} size="sm" />
                        <span>− 3 =</span>
                        <input
                          type="text"
                          disabled={dis}
                          value={s04Vals[3]}
                          onChange={(e) => updateVal(3, e.target.value)}
                          placeholder="hasil"
                          aria-label="Sisa jus"
                          className="min-h-[44px] w-24 rounded-xl border-2 border-slate-300 bg-white px-2.5 text-center text-sm font-extrabold text-slate-900 focus:border-emerald-500 focus:outline-none disabled:bg-slate-100"
                        />
                        <span>liter</span>
                      </>
                    )}
                    {k === 3 && (
                      <>
                        <span>1,5 ÷ 0,25 =</span>
                        <input
                          type="text"
                          disabled={dis}
                          value={s04Vals[4]}
                          onChange={(e) => updateVal(4, e.target.value)}
                          placeholder="hasil"
                          aria-label="Banyak botol"
                          className="min-h-[44px] w-24 rounded-xl border-2 border-slate-300 bg-white px-2.5 text-center text-sm font-extrabold text-slate-900 focus:border-emerald-500 focus:outline-none disabled:bg-slate-100"
                        />
                        <span>botol</span>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-center md:col-span-5">
            <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">
              Hasil akhir
            </p>
            <JugSvg remain={used ? 1.5 : 4.5} used={used ? 3 : 0} caption={cap} />
            <div className="flex items-center justify-center gap-1.5">
              {Array.from({ length: 6 }, (_, i) => (
                <BottleSvg key={i} full={fin} />
              ))}
            </div>
            <p className="font-display text-lg font-extrabold text-slate-900">
              {fin ? '6 botol penuh' : '… botol'}
            </p>
            <p className="text-xs font-semibold text-slate-500">Botol 0,25 L</p>
          </div>
        </div>
      );
    }

    // E6-S05
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-3 py-2.5 text-xs font-extrabold text-emerald-950">
          <span>4½ L</span>
          <span>→</span>
          <span>× 2/3</span>
          <span>→</span>
          <span>−</span>
          <span>→</span>
          <span>desimal</span>
          <span>→</span>
          <span>÷ 0,25</span>
          <span>→</span>
          <span>6 botol</span>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-sm font-extrabold text-slate-900">1. {Q1.p}</legend>
          {Q1.o.map((opt) => (
            <button
              key={opt.id}
              type="button"
              disabled={isLocked}
              onClick={() => {
                play('click');
                setS05Q1(opt.id);
                setFeedback(null);
              }}
              className={`min-h-[46px] rounded-2xl border-2 px-4 py-2.5 text-left text-xs font-bold transition-all sm:text-sm ${
                s05Q1 === opt.id
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-300'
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
                setS05Q2(opt.id);
                setFeedback(null);
              }}
              className={`min-h-[46px] rounded-2xl border-2 px-4 py-2.5 text-left text-xs font-bold transition-all sm:text-sm ${
                s05Q2 === opt.id
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-300'
              }`}
            >
              {opt.t}
            </button>
          ))}
        </fieldset>

        <div className="flex flex-col gap-2">
          <label htmlFor="e6-m1-q3" className="text-sm font-extrabold text-slate-900">
            3. Apa yang kamu pelajari tentang menghubungkan beberapa konsep?
          </label>
          <div className="flex flex-wrap gap-2">
            {[
              'Aku belajar bahwa…',
              'Pecahan dan desimal saling…',
              'Lain kali aku akan…',
            ].map((starter) => (
              <button
                key={starter}
                type="button"
                disabled={isLocked}
                onClick={() => {
                  play('click');
                  setS05Q3((prev) => (prev ? `${prev} ${starter}` : starter));
                }}
                className="min-h-[38px] rounded-xl border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-sky-900 hover:bg-sky-100"
              >
                {starter}
              </button>
            ))}
          </div>
          <textarea
            id="e6-m1-q3"
            rows={4}
            disabled={isLocked}
            value={s05Q3}
            onChange={(e) => {
              setS05Q3(e.target.value);
              setFeedback(null);
            }}
            placeholder="Tulis dengan kata-katamu sendiri"
            className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE 6 · MISI 1 · DT 6.1 INTEGRATE"
      missionTitle="The Nexus of Mathematical Connections · Nexus Koneksi Matematis"
      missionSubtitle="Menghubungkan berbagai konsep pecahan, desimal, operasi, dan konteks ke dalam satu alur penyelesaian."
      stageLabel={scene.tag}
      stageTip={scene.stageHint}
      stageFooter={`Integration Crystal: ${litCrystal} dari 5 keping menyala · Sentuh atau seret untuk berinteraksi`}
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1} dari ${SCENES.length} · Skor ${score}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      sceneIcon={scene.icon}
      kicker={scene.tag}
      title={finished ? 'Misi 1 Selesai!' : scene.title}
      description={
        finished
          ? 'Kamu mengoordinasikan pecahan, desimal, operasi, dan konteks dalam satu rantai.'
          : scene.ins
      }
      feedback={feedback}
      actionLabel={
        finished
          ? onNextMission
            ? 'Lanjut ke Misi 2: Labirin Representasi'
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
            title="Didactical Gate – Concept Integration Gate"
            items={GATE_ITEMS}
            passedIds={passed}
          />
        </div>
      }
    />
  );
}
