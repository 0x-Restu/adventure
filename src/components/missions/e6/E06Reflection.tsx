import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Check, GripVertical, Sparkles } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import { DidacticalGatePanel, NpcDialogCard } from '../e3/FractionVisuals';
import { BridgeSvg, CrownSvg, HintButtonPanel } from './E06Visuals';

interface E06ReflectionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
}

const SCENES = [
  {
    id: 'E6-S21',
    tag: 'OPENING',
    speaker: 'Knowledge Sage',
    avatar: '🦉',
    icon: '🧭',
    title: 'Selamat datang kembali',
    stageHint: 'Ingat kembali misi 1 sampai 4',
    say: 'Kamu telah menyelesaikan seluruh misi Episode 6. Sekarang saatnya merefleksikan apa yang kamu pelajari dan bagaimana kamu berpikir.',
    sayDone: 'Terima kasih sudah jujur. Mari kita periksa kembali cara berpikirmu, satu per satu.',
    ins: 'Ketuk keempat kartu misi untuk mengingatnya, lalu pilih kesiapanmu dan seberapa yakin kamu di awal Episode 6.',
    gate: [] as string[],
  },
  {
    id: 'E6-S22',
    tag: 'CONNECT THE CONCEPTS',
    speaker: 'Knowledge Sage',
    avatar: '🦉',
    icon: '🕸️',
    title: 'Hubungkan konsep-konsepmu',
    stageHint: 'Pilih konsep yang relevan',
    say: 'Konsep apa saja yang berhubungan dalam menyelesaikan masalah-masalah di Episode 6?',
    sayDone: 'Konsep-konsep itu bukan pulau terpisah. Mereka bekerja bersama.',
    ins: 'Pilih konsep yang kamu pakai di Episode 6, lalu pilih pernyataan yang paling menggambarkan hubungan antar konsep itu.',
    gate: ['connect'],
  },
  {
    id: 'E6-S23',
    tag: 'REFLECT ON REPRESENTATION',
    speaker: 'Knowledge Sage',
    avatar: '🦉',
    icon: '🎭',
    title: 'Pilih representasi yang tepat',
    stageHint: 'Tujuan menentukan representasi',
    say: 'Bagaimana kamu menentukan representasi yang digunakan?',
    sayDone: 'Representasi yang tepat membuat hubungan terlihat jelas.',
    ins: 'Untuk setiap tujuan, pilih representasi yang paling membantu. Lalu jelaskan mengapa kamu memilih representasi berbeda untuk tujuan berbeda.',
    gate: ['rep'],
  },
  {
    id: 'E6-S24',
    tag: 'REFLECT ON MODELING',
    speaker: 'Knowledge Sage',
    avatar: '🦉',
    icon: '🌉',
    title: 'Peran model dalam penyelesaian',
    stageHint: 'Tuliskan dengan kata-katamu',
    say: 'Apa peran model dalam menyelesaikan masalah kompleks?',
    sayDone: 'Model adalah jembatan: dari cerita nyata ke matematika, lalu kembali ke cerita nyata.',
    ins: 'Perhatikan bagan di atas. Tuliskan dengan kata-katamu: apa peran model dalam menyelesaikan masalah?',
    gate: ['model'],
  },
  {
    id: 'E6-S25',
    tag: 'REFLECT ON REASONING',
    speaker: 'Knowledge Sage',
    avatar: '🦉',
    icon: '⚖️',
    title: 'Klaim, bukti, dan alasan',
    stageHint: 'Mengapa hasil perlu dibuktikan?',
    say: 'Mengapa hasil perhitungan perlu disertai alasan dan bukti?',
    sayDone: 'Hasil tanpa bukti hanyalah tebakan yang rapi. Bukti membuatnya bisa dipercaya.',
    ins: 'Pilih bukti dan alasan terbaik untuk klaim di atas, lalu pilih mengapa alasan dan bukti itu penting.',
    gate: ['reason'],
  },
  {
    id: 'E6-S26',
    tag: 'REFLECT ON STRATEGY',
    speaker: 'Knowledge Sage',
    avatar: '🦉',
    icon: '🛠️',
    title: 'Bandingkan dua strategi',
    stageHint: 'Efektif, akurat, sesuai konteks',
    say: 'Mana strategi yang lebih efisien? Mengapa?',
    sayDone: 'Strategi yang baik bukan hanya cepat. Ia juga tepat dan sesuai dengan soalnya.',
    ins: 'Untuk setiap strategi, centang kriteria yang dipenuhinya. Lalu pilih strategi yang lebih baik untuk soal jus.',
    gate: ['strategy'],
  },
  {
    id: 'E6-S27',
    tag: 'INTEGRATION MAP',
    speaker: 'Knowledge Sage',
    avatar: '🦉',
    icon: '🗺️',
    title: 'Susun peta berpikir terpadu',
    stageHint: 'Urutkan dari awal sampai keputusan',
    say: 'Susun kembali alur berpikir terpadu yang kamu gunakan.',
    sayDone: 'Itulah alur berpikir terpadumu: dari memahami sampai memutuskan.',
    ins: 'Seret kartu atau pakai tombol panah untuk mengurutkan langkah berpikir dari awal sampai keputusan akhir.',
    gate: ['integrate'],
  },
  {
    id: 'E6-S28',
    tag: 'CHALLENGE REFLECTION',
    speaker: 'Knowledge Sage',
    avatar: '🦉',
    icon: '🧗',
    title: 'Tantangan terbesarmu',
    stageHint: 'Bagian mana yang paling sulit?',
    say: 'Bagian mana yang paling menantang pada Episode 6?',
    sayDone: 'Mengenali bagian yang sulit adalah langkah awal untuk menguasainya.',
    ins: 'Pilih satu bagian yang paling menantang, lalu tuliskan mengapa bagian itu terasa sulit atau kapan mulai terasa lebih mudah.',
    gate: [] as string[],
  },
  {
    id: 'E6-S29',
    tag: 'AFFECTIVE REFLECTION',
    speaker: 'Knowledge Sage',
    avatar: '🦉',
    icon: '💛',
    title: 'Seberapa yakin kamu sekarang?',
    stageHint: 'Bandingkan awal dan akhir',
    say: 'Seberapa yakin kamu sekarang menghadapi masalah matematika yang tidak langsung menunjukkan cara penyelesaiannya?',
    sayDone: 'Apa pun angkanya, kamu sudah jujur menilai dirimu, dan itu bagian penting dari belajar.',
    ins: 'Beri bintang untuk keyakinanmu sekarang, lalu pilih hal yang terasa berubah dibanding awal Episode 6.',
    gate: [] as string[],
  },
  {
    id: 'E6-S30',
    tag: 'COMPLETION',
    speaker: 'Knowledge Sage',
    avatar: '🦉',
    icon: '👑',
    title: 'Selamat, Episode 6 selesai',
    stageHint: 'Rangkuman pencapaian',
    say: 'Selamat! Kamu telah menyelesaikan perjalanan belajar dari Episode 1 sampai 6. Apa pesan utama yang kamu bawa pulang?',
    sayDone: 'Pengetahuan yang terintegrasi adalah kekuatanmu. Sampai jumpa di petualangan berikutnya!',
    ins: 'Lihat rangkuman capaianmu, lalu pilih pernyataan yang paling menggambarkan perasaanmu saat ini.',
    gate: [] as string[],
  },
] as const;

const GATE_ITEMS = [
  { id: 'connect', text: 'Menghubungkan beberapa konsep' },
  { id: 'rep', text: 'Menggunakan representasi secara strategis' },
  { id: 'model', text: 'Membangun model sesuai konteks' },
  { id: 'strategy', text: 'Memilih, melaksanakan, dan mengevaluasi strategi' },
  { id: 'reason', text: 'Memberikan alasan, bukti, dan validasi' },
  { id: 'integrate', text: 'Mengintegrasikan seluruh proses berpikir' },
] as const;

const LVNAME = ['Perlu diperkuat', 'Cukup', 'Kuat'] as const;

const MISI = [
  {
    id: 'm1',
    n: 'Misi 1 · Nexus of Mathematical Connections',
    t: 'Menghubungkan pecahan, desimal, dan operasi hitung.',
  },
  {
    id: 'm2',
    n: 'Misi 2 · Labyrinth of Representations',
    t: 'Memilih dan mengganti representasi sesuai tujuan.',
  },
  {
    id: 'm3',
    n: 'Misi 3 · Forge of Integrated Strategies',
    t: 'Menyusun, memilih, dan membandingkan strategi.',
  },
  {
    id: 'm4',
    n: 'Misi 4 · Citadel of Integrated Thinking',
    t: 'Memadukan semuanya lalu memvalidasi solusi.',
  },
] as const;

const READY = [
  { id: 'siap', t: 'Siap merefleksikan' },
  { id: 'ragu', t: 'Masih ragu' },
  { id: 'fokus', t: 'Kurang fokus' },
] as const;

const CONCEPTS = [
  { id: 'c1', ok: true, t: 'Perkalian pecahan' },
  { id: 'c2', ok: true, t: 'Pembagian pecahan' },
  { id: 'c3', ok: true, t: 'Pecahan dan desimal' },
  { id: 'c4', ok: true, t: 'Operasi hitung' },
  { id: 'c5', ok: true, t: 'Hubungan antaroperasi' },
  { id: 'c6', ok: false, t: 'Luas lingkaran' },
  { id: 'c7', ok: false, t: 'Bilangan prima' },
  { id: 'c8', ok: false, t: 'Hafalan langkah tanpa makna' },
] as const;

const LINK = [
  {
    id: 'a',
    lv: 2,
    t: 'Dalam satu masalah, beberapa konsep dipakai bergantian: pecahan dan desimal menyatakan nilai yang sama, dan perkalian serta pembagian saling berkebalikan.',
  },
  { id: 'b', lv: 1, t: 'Setiap konsep dipakai sendiri-sendiri pada soal yang berbeda.' },
  { id: 'c', lv: 0, t: 'Konsep tidak perlu dihubungkan, cukup hafal langkahnya.' },
] as const;

const REPS = [
  { id: 'pec', t: 'Pecahan' },
  { id: 'des', t: 'Desimal' },
  { id: 'vis', t: 'Visual (batang atau area)' },
  { id: 'gar', t: 'Garis bilangan' },
  { id: 'sim', t: 'Simbol' },
] as const;

const GOALS = [
  {
    id: 'g1',
    t: 'Melihat bagian dari suatu keseluruhan, misalnya 2/5 dari 7,5 L jus.',
    ok: ['vis'],
  },
  {
    id: 'g2',
    t: 'Menempatkan 3/4 dan 0,8 untuk dibandingkan mana yang lebih besar.',
    ok: ['gar'],
  },
  {
    id: 'g3',
    t: 'Menuliskan langkah hitung secara ringkas, misalnya 2/5 × 7,5 = 3,0.',
    ok: ['sim', 'pec'],
  },
] as const;

const WHYREP = [
  {
    id: 'a',
    lv: 2,
    t: 'Setiap representasi menonjolkan hal yang berbeda, jadi memilih yang sesuai tujuan membuat masalah lebih jelas.',
  },
  { id: 'b', lv: 1, t: 'Satu representasi yang kukuasai sudah cukup untuk semua soal.' },
  { id: 'c', lv: 0, t: 'Representasi hanya hiasan dan tidak memengaruhi cara berpikir.' },
] as const;

const ROLE_START = [
  'Model membantu aku…',
  'Tanpa model, aku…',
  'Model menghubungkan situasi dengan…',
] as const;

const BUKTI = [
  {
    id: 'a',
    lv: 2,
    t: 'Sisa jus 4,5 L dibagi menurut rasio 3 : 2 : 1, jadi A mendapat 3/6 × 4,5 = 2,25 L.',
  },
  { id: 'b', lv: 1, t: 'Aku menghitungnya memakai kalkulator.' },
  { id: 'c', lv: 0, t: 'Wilayah A pasti paling banyak karena namanya huruf pertama.' },
] as const;

const ALASAN = [
  { id: 'a', lv: 0, t: 'Hasilnya pasti benar karena aku sudah yakin.' },
  {
    id: 'b',
    lv: 2,
    t: 'A mendapat 3 dari 6 bagian, dan hasilnya bisa diperiksa ulang: 2,25 + 1,5 + 0,75 = 4,5 L, sama dengan sisa jus.',
  },
  { id: 'c', lv: 1, t: 'Angkanya terlihat masuk akal.' },
] as const;

const KENAPA = [
  { id: 'a', lv: 1, t: 'Supaya jawabanku terlihat lebih panjang.' },
  {
    id: 'b',
    lv: 2,
    t: 'Supaya orang lain dan aku sendiri dapat memeriksa, dan kesalahan lebih mudah ditemukan.',
  },
  { id: 'c', lv: 0, t: 'Alasan dan bukti tidak perlu kalau hasilnya benar.' },
] as const;

const STRAT_CRIT = [
  { id: 'ef', t: 'Efektif (cepat dan tidak bertele-tele)' },
  { id: 'ak', t: 'Akurat (hasilnya tepat)' },
  { id: 'ko', t: 'Sesuai konteks soal' },
] as const;

const STRATS: Record<
  'A' | 'B',
  { t: string; d: string; ok: Record<'ef' | 'ak' | 'ko', boolean> }
> = {
  A: {
    t: 'Strategi A',
    d: 'Hitung 2/5 × 7,5 = 3,0 L, kurangkan untuk mendapat sisa 4,5 L, lalu bagi sisa menurut rasio 3 : 2 : 1.',
    ok: { ef: true, ak: true, ko: true },
  },
  B: {
    t: 'Strategi B',
    d: 'Bagi 7,5 L sama rata untuk tiga wilayah.',
    ok: { ef: true, ak: false, ko: false },
  },
};

const FLOW = [
  { id: 'f1', t: 'Pahami masalah' },
  { id: 'f2', t: 'Hubungkan konsep' },
  { id: 'f3', t: 'Pilih representasi' },
  { id: 'f4', t: 'Bangun model' },
  { id: 'f5', t: 'Tentukan strategi' },
  { id: 'f6', t: 'Hitung dan jelaskan' },
  { id: 'f7', t: 'Validasi hasil' },
  { id: 'f8', t: 'Ambil keputusan' },
] as const;

const FLOW_START = ['f8', 'f6', 'f1', 'f7', 'f4', 'f2', 'f5', 'f3'];

const TANT = [
  { id: 't1', t: 'Memahami masalah' },
  { id: 't2', t: 'Menentukan konsep' },
  { id: 't3', t: 'Memilih representasi' },
  { id: 't4', t: 'Membuat model' },
  { id: 't5', t: 'Memilih strategi' },
  { id: 't6', t: 'Memberi alasan' },
  { id: 't7', t: 'Memvalidasi hasil' },
  { id: 't8', t: 'Lainnya' },
] as const;

const WHY_START = ['Aku merasa sulit karena…', 'Aku mulai paham ketika…'] as const;

const BETTER = [
  { id: 'b1', t: 'Aku lebih berani mencoba soal yang tampak rumit.' },
  { id: 'b2', t: 'Aku lebih tahu langkah pertama yang harus kulakukan.' },
  { id: 'b3', t: 'Aku tidak terlalu takut salah.' },
  { id: 'b4', t: 'Aku lebih sering memeriksa kembali jawabanku.' },
  { id: 'b5', t: 'Belum ada yang terasa berubah.' },
] as const;

const FEEL = [
  { id: 'f1', t: 'Aku merasa berhasil: aku bisa menghubungkan banyak hal sekaligus.' },
  { id: 'f2', t: 'Aku menyadari perkembanganku, dan aku masih ingin berlatih.' },
  { id: 'f3', t: 'Aku masih merasa kesulitan dan ingin dibantu.' },
] as const;

function countWords(t: string): number {
  return String(t || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function lvlOf(sum: number, n: number): 0 | 1 | 2 {
  const r = sum / (2 * n);
  return r >= 0.8 ? 2 : r >= 0.5 ? 1 : 0;
}

export function E06Reflection({
  onComplete,
  onRecordWrong,
  onBackToMap,
}: E06ReflectionProps) {
  const { play, setTheme } = useGameAudio();

  useEffect(() => {
    setTheme('calm');
    return () => setTheme('adventure');
  }, [setTheme]);

  const [sceneIndex, setSceneIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintText, setHintText] = useState<string | null>(null);
  const [passed, setPassed] = useState<Set<string>>(() => new Set());
  const [sceneLevels, setSceneLevels] = useState<Record<string, 0 | 1 | 2>>({});
  const [mode, setMode] = useState<'check' | 'next'>('check');
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // S21
  const [s21Seen, setS21Seen] = useState<string[]>([]);
  const [s21Ready, setS21Ready] = useState<string | null>(null);
  const [s21Pre, setS21Pre] = useState<number>(0);

  // S22
  const [s22Sel, setS22Sel] = useState<string[]>([]);
  const [s22Link, setS22Link] = useState<string | null>(null);

  // S23
  const [s23Goals, setS23Goals] = useState<Record<string, string>>({});
  const [s23Why, setS23Why] = useState<string | null>(null);
  const [s23Res, setS23Res] = useState<Record<string, boolean> | null>(null);

  // S24
  const [s24Text, setS24Text] = useState('');
  const role24Ref = useRef<HTMLTextAreaElement | null>(null);

  // S25
  const [s25Bk, setS25Bk] = useState<string | null>(null);
  const [s25Al, setS25Al] = useState<string | null>(null);
  const [s25Kn, setS25Kn] = useState<string | null>(null);

  // S26
  const [s26Crit, setS26Crit] = useState<Record<'A' | 'B', Record<string, boolean>>>({
    A: {},
    B: {},
  });
  const [s26Pick, setS26Pick] = useState<'A' | 'B' | null>(null);
  const [s26Checked, setS26Checked] = useState(false);

  // S27
  const [s27Order, setS27Order] = useState<string[]>(() => [...FLOW_START]);
  const [s27Checked, setS27Checked] = useState(false);
  const [s27DragIndex, setS27DragIndex] = useState<number | null>(null);
  const [s27HoverIndex, setS27HoverIndex] = useState<number | null>(null);

  // S28
  const [s28Ch, setS28Ch] = useState<string | null>(null);
  const [s28Other, setS28Other] = useState('');
  const [s28Why, setS28Why] = useState('');
  const why28Ref = useRef<HTMLTextAreaElement | null>(null);

  // S29
  const [s29Post, setS29Post] = useState<number>(0);
  const [s29Better, setS29Better] = useState<string[]>([]);

  // S30
  const [s30Feel, setS30Feel] = useState<string | null>(null);

  const scene = SCENES[sceneIndex];
  const challengeName =
    s28Ch === 't8'
      ? s28Other.trim() || 'Lainnya'
      : TANT.find((t) => t.id === s28Ch)?.t ?? '-';

  const recordInfo = (title: string, text: string) => {
    play('click');
    setFeedback({ message: `${title}: ${text}`, isSuccess: false });
  };

  const passScene = (level: 0 | 1 | 2, title: string, text: string) => {
    const pts = Math.max(5, [6, 8, 10][level] - Math.min(hintsUsed, 2));
    setScore((prev) => Math.min(100, prev + pts));
    setSceneLevels((prev) => ({ ...prev, [scene.id]: level }));
    setPassed((prev) => {
      const next = new Set(prev);
      scene.gate.forEach((g) => next.add(g));
      return next;
    });
    setMode('next');
    play(sceneIndex === SCENES.length - 1 ? 'complete' : 'correct');
    setFeedback({ message: `${title} — ${text} (+${pts} poin)`, isSuccess: true });
  };

  const assessScene = (
    level: 0 | 1 | 2,
    rubric: readonly [readonly [string, string], readonly [string, string], readonly [string, string]],
    selected: string[],
    fields: Array<{ label: string; value: string }> = [],
  ) => {
    const nextTries = tries + 1;
    setTries(nextTries);
    setSceneLevels((prev) => ({ ...prev, [scene.id]: level }));
    const [head, body] = rubric[level];
    if (level === 2 || nextTries >= 2) {
      passScene(level, head, body);
      return;
    }
    const msg = `${head}: ${body} Kamu boleh memperkuat jawabanmu lalu periksa lagi.`;
    play('wrong');
    setFeedback({ message: msg, isSuccess: false });
    onRecordWrong({
      step: `${scene.id} · ${scene.title}`,
      prompt: scene.say,
      outcome: 'belum lengkap',
      feedback: msg,
      answer: { selected, fields },
    });
  };

  const handleHint = () => {
    const nextHintCount = hintsUsed + 1;
    setHintsUsed(nextHintCount);
    const l = Math.min(nextHintCount, 2);

    if (scene.id === 'E6-S21') {
      setHintText(
        l < 2
          ? 'Mulailah dari kartu misi. Tidak perlu mengingat semuanya dengan sempurna.'
          : 'Tidak ada pilihan yang salah di sini. Pilih yang paling jujur menggambarkan dirimu saat ini.',
      );
    } else if (scene.id === 'E6-S22') {
      setHintText(
        l < 2
          ? 'Ingat soal jus: 2/5 dari 7,5 L, lalu sisanya dibagi menurut rasio. Konsep apa saja yang muncul?'
          : 'Lima kartu pertama dipakai di Episode 6. Luas lingkaran, bilangan prima, dan hafalan tanpa makna tidak membantu menyelesaikan masalah itu.',
      );
    } else if (scene.id === 'E6-S23') {
      setHintText(
        l < 2
          ? 'Tanyakan pada diri sendiri: untuk tujuan ini, apa yang paling ingin kulihat?'
          : 'Bagian dari keseluruhan paling jelas dengan gambar batang. Perbandingan dua bilangan paling jelas pada garis bilangan. Langkah ringkas paling pas dengan simbol atau pecahan.',
      );
    } else if (scene.id === 'E6-S24') {
      setHintText(
        l < 2
          ? 'Lihat bagan: model berada di antara situasi nyata dan penyelesaian. Apa yang dilakukan model di sana?'
          : 'Contoh kerangka: "Model mengubah situasi nyata menjadi bentuk matematika, sehingga aku bisa menyusun langkah dan memeriksa hasilnya."',
      );
    } else if (scene.id === 'E6-S25') {
      setHintText(
        l < 2
          ? 'Bukti yang kuat bisa diperiksa orang lain. Perasaan yakin saja belum cukup.'
          : 'Bukti memuat angka dan perhitungan. Alasan menjelaskan mengapa perhitungan itu masuk akal, misalnya lewat pemeriksaan ulang.',
      );
    } else if (scene.id === 'E6-S26') {
      setHintText(
        l < 2
          ? 'Soal memakai rasio 3 : 2 : 1. Apakah pembagian sama rata menghasilkan bagian yang sesuai rasio?'
          : 'Strategi B memang cepat, tetapi hasilnya tidak sesuai rasio dan tidak memperhitungkan bagian yang dipakai bersama.',
      );
    } else if (scene.id === 'E6-S27') {
      setHintText(
        l < 2
          ? 'Awal: memahami masalah. Akhir: mengambil keputusan. Validasi hasil terjadi sebelum keputusan.'
          : 'Urutan: pahami, hubungkan konsep, pilih representasi, bangun model, tentukan strategi, hitung dan jelaskan, validasi, putuskan.',
      );
    } else if (scene.id === 'E6-S28') {
      setHintText(
        l < 2
          ? 'Tidak ada tantangan yang salah. Pilih bagian yang paling sering membuatmu ragu.'
          : 'Gunakan awalan kalimat, lalu lengkapi dengan kejadian nyata: soal apa, langkah apa, dan apa yang kamu rasakan.',
      );
    } else if (scene.id === 'E6-S29') {
      setHintText(
        l < 2
          ? 'Pikirkan soal rumit yang tidak langsung kamu tahu caranya. Seberapa tenang kamu mencobanya sekarang?'
          : 'Bandingkan dengan kamu di awal Episode 6 pada panel perbandingan. Pilih pernyataan yang paling jujur, termasuk "belum ada yang berubah".',
      );
    } else {
      setHintText(
        l < 2
          ? 'Pilih yang paling jujur. Ketiganya adalah perasaan yang wajar.'
          : 'Tidak ada pilihan yang lebih baik atau lebih buruk. Guru akan membaca pilihanmu untuk membantu langkah berikutnya.',
      );
    }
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
        setHintsUsed(0);
        setHintText(null);
        setMode('check');
        setFeedback(null);
      } else {
        setFinished(true);
        const diff = s29Post - s21Pre;
        const ccText = s21Pre
          ? `${s21Pre} → ${s29Post} bintang${diff > 0 ? ` (naik ${diff})` : diff === 0 ? ' (tetap)' : ` (turun ${-diff})`}`
          : '-';
        onComplete(
          score,
          `Refleksi Episode 6 selesai (${score}/100). Keyakinan diri: ${ccText} · Tantangan utama: ${challengeName}.`,
          [
            'Menyadari keterkaitan antarkonsep dan memilih representasi sesuai tujuan',
            'Menilai peran model, kekuatan bukti, dan efektivitas strategi',
            'Menyusun alur berpikir matematis terpadu dari memahami hingga memutuskan',
          ],
        );
      }
      return;
    }

    if (scene.id === 'E6-S21') {
      if (s21Seen.length < 4) {
        recordInfo(
          'Ingat keempat misi',
          'Ketuk kartu yang belum terbuka agar semua misi teringat kembali.',
        );
        return;
      }
      if (!s21Ready) {
        recordInfo(
          'Pilih kesiapanmu',
          'Pilih salah satu: siap, masih ragu, atau kurang fokus. Semuanya boleh.',
        );
        return;
      }
      if (!s21Pre) {
        recordInfo('Beri bintang', 'Pilih berapa yakin kamu di awal Episode 6.');
        return;
      }
      const texts: Record<string, string> = {
        siap: 'Bagus, kamu siap. Kita mulai dari yang paling mudah diingat.',
        ragu: 'Wajar kalau masih ragu. Kita jalan pelan, satu pertanyaan sekali, dan tidak ada jawaban yang dihakimi.',
        fokus: 'Tarik napas dulu. Kita hanya mengerjakan satu adegan sekali, dan itu cukup.',
      };
      passScene(2, 'Refleksi dimulai', texts[s21Ready]);
      return;
    }

    if (scene.id === 'E6-S22') {
      if (s22Sel.length === 0) {
        recordInfo('Pilih konsepnya', 'Pilih konsep yang menurutmu terpakai di Episode 6.');
        return;
      }
      if (!s22Link) {
        recordInfo('Pilih hubungannya', 'Pilih satu pernyataan tentang hubungan antar konsep.');
        return;
      }
      const rel = s22Sel.filter((id) => CONCEPTS.find((c) => c.id === id)?.ok).length;
      const extra = s22Sel.length - rel;
      const sl: 0 | 1 | 2 = rel >= 4 && extra === 0 ? 2 : rel >= 3 && extra <= 1 ? 1 : 0;
      const ll = (LINK.find((o) => o.id === s22Link)?.lv ?? 0) as 0 | 1 | 2;
      const level = Math.min(sl, ll) as 0 | 1 | 2;
      assessScene(
        level,
        [
          [
            'Belum terhubung',
            'Jawabanmu masih memilih sedikit konsep yang relevan atau menganggap konsep berdiri sendiri. Coba cari konsep yang benar-benar dipakai dalam masalah jus dan pecahan.',
          ],
          [
            'Sebagian terhubung',
            'Kamu menyebut beberapa konsep penting. Masih ada konsep lain atau hubungan antar konsep yang bisa kamu perjelas.',
          ],
          [
            'Konsepmu terhubung',
            'Kamu mengenali banyak konsep yang relevan dan melihat bahwa mereka dipakai bergantian dalam satu masalah.',
          ],
        ],
        s22Sel,
        [{ label: 'Hubungan antar konsep', value: LINK.find((o) => o.id === s22Link)?.t ?? '-' }],
      );
      return;
    }

    if (scene.id === 'E6-S23') {
      if (GOALS.some((g) => !s23Goals[g.id])) {
        recordInfo('Lengkapi pilihanmu', 'Pilih satu representasi untuk setiap tujuan.');
        return;
      }
      if (!s23Why) {
        recordInfo('Pilih alasanmu', 'Pilih alasan mengapa satu representasi tidak cukup.');
        return;
      }
      const nextRes: Record<string, boolean> = {};
      let ok = 0;
      GOALS.forEach((g) => {
        const good = (g.ok as readonly string[]).includes(s23Goals[g.id]);
        nextRes[g.id] = good;
        if (good) ok++;
      });
      setS23Res(nextRes);
      const sl: 0 | 1 | 2 = ok === 3 ? 2 : ok >= 2 ? 1 : 0;
      const wl = (WHYREP.find((o) => o.id === s23Why)?.lv ?? 0) as 0 | 1 | 2;
      const level = Math.min(sl, wl) as 0 | 1 | 2;
      assessScene(
        level,
        [
          [
            'Belum menimbang tujuan',
            'Kamu masih memilih representasi tanpa melihat tujuannya. Tanyakan dulu: apa yang ingin kulihat atau lakukan?',
          ],
          [
            'Sebagian sesuai tujuan',
            `${ok} dari 3 pilihan sesuai tujuan. Periksa tujuan yang bertanda merah dan alasanmu.`,
          ],
          [
            'Representasimu sesuai tujuan',
            'Kamu memilih representasi berdasarkan tujuan, bukan kebiasaan. Itulah penggunaan representasi yang strategis.',
          ],
        ],
        [s23Why],
        GOALS.map((g, i) => ({
          label: `Tujuan ${i + 1}`,
          value: REPS.find((r) => r.id === s23Goals[g.id])?.t ?? '-',
        })),
      );
      return;
    }

    if (scene.id === 'E6-S24') {
      const w = countWords(s24Text);
      if (w < 4) {
        recordInfo(
          'Tulis dulu',
          'Tuliskan setidaknya satu kalimat tentang peran model (minimal 4 kata).',
        );
        return;
      }
      const t = s24Text.toLowerCase();
      const A =
        /(wakili|mewakili|terjemah|ubah|mengubah|gambar|menggambar|visual|susun|menyusun|sederhana|menyederhanakan|bayang|memperlihatkan|menunjukkan|menyatakan|bentuk)/.test(
          t,
        );
      const B =
        /(hitung|menghitung|selesai|menyelesaikan|strategi|langkah|jawab|jawaban|menemukan|mencari|rencana|memeriksa|memvalidasi)/.test(
          t,
        );
      const C = /(situasi|masalah|soal|konteks|nyata|cerita|kenyataan|keadaan)/.test(t);
      const points = (A ? 1 : 0) + (B ? 1 : 0) + (C ? 1 : 0);
      const level: 0 | 1 | 2 = points >= 3 || (points >= 2 && w >= 14) ? 2 : points >= 1 ? 1 : 0;
      assessScene(
        level,
        [
          [
            'Belum mengaitkan dengan konteks',
            'Jawabanmu belum menyebut hubungan antara model, situasi, dan penyelesaian. Coba tulis: model membantu apa, dan terhubung ke apa?',
          ],
          [
            'Jawaban masih umum',
            'Kamu sudah menyebut sebagian peran model. Tambahkan bagaimana model menghubungkan situasi nyata dengan cara menyelesaikannya.',
          ],
          [
            'Peran model dijelaskan dengan baik',
            'Kamu menjelaskan model sebagai penghubung antara situasi, penyelesaian, dan kembali ke konteks.',
          ],
        ],
        [],
        [{ label: 'Peran model menurutku', value: s24Text.trim() }],
      );
      return;
    }

    if (scene.id === 'E6-S25') {
      if (!s25Bk || !s25Al || !s25Kn) {
        recordInfo(
          'Lengkapi bagiannya',
          'Pilih satu jawaban untuk bukti, alasan, dan pentingnya bukti.',
        );
        return;
      }
      const sum =
        (BUKTI.find((o) => o.id === s25Bk)?.lv ?? 0) +
        (ALASAN.find((o) => o.id === s25Al)?.lv ?? 0) +
        (KENAPA.find((o) => o.id === s25Kn)?.lv ?? 0);
      const level = lvlOf(sum, 3);
      assessScene(
        level,
        [
          [
            'Alasan dan bukti belum kuat',
            'Jawabanmu belum menunjukkan bukti dan alasan yang dapat diperiksa orang lain. Bukti yang kuat memuat perhitungan, bukan perasaan.',
          ],
          [
            'Sebagian kuat',
            'Sebagian jawabanmu sudah memuat bukti atau alasan. Cari yang bisa diperiksa langkahnya oleh orang lain.',
          ],
          [
            'Bukti dan alasanmu kuat',
            'Kamu memilih perhitungan sebagai bukti dan penjelasan yang dapat diperiksa. Itu ciri penalaran yang meyakinkan.',
          ],
        ],
        [s25Bk, s25Al, s25Kn],
      );
      return;
    }

    if (scene.id === 'E6-S26') {
      if (!s26Pick) {
        recordInfo('Pilih strateginya', 'Pilih strategi yang menurutmu lebih baik.');
        return;
      }
      let ok = 0;
      (['A', 'B'] as const).forEach((k) => {
        STRAT_CRIT.forEach((c) => {
          if (Boolean(s26Crit[k][c.id]) === Boolean(STRATS[k].ok[c.id])) {
            ok++;
          }
        });
      });
      setS26Checked(true);
      if (s26Pick === 'A') ok++;
      const level: 0 | 1 | 2 = ok === 7 ? 2 : ok >= 5 ? 1 : 0;
      assessScene(
        level,
        [
          [
            'Belum dapat membandingkan',
            'Penilaianmu belum memakai kriteria efektif, akurat, dan sesuai konteks. Periksa baris yang bertanda merah.',
          ],
          [
            'Menilai sebagian aspek',
            `${ok} dari 7 penilaian tepat. Periksa baris merah, terutama apakah strategi itu tepat untuk soal yang memiliki rasio berbeda.`,
          ],
          [
            'Penilaian strategimu jelas',
            'Strategi A efektif, akurat, dan sesuai konteks. Strategi B cepat tetapi tidak akurat karena rasio 3 : 2 : 1 tidak membagi sama rata.',
          ],
        ],
        [`Pilihan: Strategi ${s26Pick}`],
        [{ label: 'Skor perbandingan kriteria', value: `${ok}/7 tepat` }],
      );
      return;
    }

    if (scene.id === 'E6-S27') {
      setS27Checked(true);
      const inPlace = s27Order.filter((id, i) => FLOW[i].id === id).length;
      const level: 0 | 1 | 2 = inPlace === 8 ? 2 : inPlace >= 5 ? 1 : 0;
      assessScene(
        level,
        [
          [
            'Urutan belum runtut',
            `${inPlace} dari 8 langkah sudah di tempat yang tepat. Mulailah dari memahami masalah dan akhiri dengan mengambil keputusan.`,
          ],
          [
            'Urutan sebagian benar',
            `${inPlace} dari 8 langkah sudah tepat. Perhatikan kartu yang bertanda merah: apa yang harus ada sebelum langkah itu?`,
          ],
          [
            'Alur lengkap dan logis',
            'Kamu memahami, menghubungkan konsep, memilih representasi, membangun model, menentukan strategi, menghitung, memvalidasi, lalu memutuskan.',
          ],
        ],
        s27Order.map((id) => FLOW.find((f) => f.id === id)?.t ?? id),
      );
      return;
    }

    if (scene.id === 'E6-S28') {
      if (!s28Ch) {
        recordInfo('Pilih tantanganmu', 'Pilih satu bagian yang paling menantang bagimu.');
        return;
      }
      if (s28Ch === 't8' && !s28Other.trim()) {
        recordInfo(
          'Tuliskan tantanganmu',
          'Kamu memilih Lainnya. Tuliskan tantangan itu di kotak yang muncul.',
        );
        return;
      }
      if (!s28Why.trim()) {
        recordInfo(
          'Tuliskan alasanmu',
          'Tuliskan satu atau dua kalimat tentang mengapa bagian itu terasa menantang.',
        );
        return;
      }
      const w = countWords(s28Why);
      const level: 0 | 1 | 2 = w >= 6 && s28Why.trim().length >= 25 ? 2 : w >= 3 ? 1 : 0;
      assessScene(
        level,
        [
          [
            'Tantangan belum dijelaskan',
            'Alasanmu masih sangat singkat. Coba tulis apa yang terjadi saat kamu merasa sulit.',
          ],
          [
            'Alasan masih umum',
            'Coba lebih spesifik: pada saat apa bagian itu terasa sulit, dan apa yang membuatnya sulit?',
          ],
          [
            'Alasan yang spesifik',
            'Kamu menyebut tantangan dan alasannya dengan jelas. Kamu bisa melatih bagian itu satu langkah demi satu langkah.',
          ],
        ],
        [challengeName],
        [{ label: 'Alasanku', value: s28Why.trim() }],
      );
      return;
    }

    if (scene.id === 'E6-S29') {
      if (!s29Post) {
        recordInfo('Beri bintang', 'Pilih berapa yakin kamu sekarang.');
        return;
      }
      if (s29Better.length === 0) {
        recordInfo(
          'Pilih satu hal',
          'Pilih setidaknya satu pernyataan tentang apa yang terasa berubah.',
        );
        return;
      }
      const diff = s29Post - s21Pre;
      const lead =
        s29Post >= 4
          ? 'Kamu yakin dan positif.'
          : s29Post === 3
            ? 'Kamu cukup yakin, dan masih ada ruang untuk ragu. Itu wajar.'
            : 'Kamu masih kurang yakin, dan itu jujur. Keyakinan tumbuh lewat latihan kecil.';
      const cmp = !s21Pre
        ? ''
        : diff > 0
          ? ` Keyakinanmu naik ${diff} bintang dibanding awal Episode 6.`
          : diff === 0
            ? ' Keyakinanmu tetap sama dengan awal Episode 6, dan kini kamu punya lebih banyak alat untuk memulai.'
            : ` Keyakinanmu ${-diff} bintang lebih rendah dibanding awal. Soal yang lebih sulit membuatmu lebih sadar apa yang belum kamu kuasai, dan itu bukan kegagalan.`;
      passScene(2, 'Perasaanmu tercatat', lead + cmp);
      return;
    }

    if (scene.id === 'E6-S30') {
      if (!s30Feel) {
        recordInfo(
          'Pilih pesanmu',
          'Pilih satu pernyataan yang paling menggambarkan perasaanmu.',
        );
        return;
      }
      const texts: Record<string, string> = {
        f1: 'Kamu merasa berhasil, dan itu pantas. Kamu sudah membuktikan bahwa banyak hal bisa kamu hubungkan sekaligus.',
        f2: 'Menyadari perkembangan sambil tetap ingin berlatih adalah sikap pembelajar sejati.',
        f3: 'Merasa kesulitan itu manusiawi. Kamu sudah menyelesaikan seluruh perjalanan, dan bantuan guru atau teman akan membuatnya lebih ringan.',
      };
      passScene(2, 'Refleksi selesai', texts[s30Feel]);
    }
  };

  const handleRestart = () => {
    play('click');
    setSceneIndex(0);
    setScore(0);
    setTries(0);
    setHintsUsed(0);
    setHintText(null);
    setPassed(new Set());
    setSceneLevels({});
    setMode('check');
    setFinished(false);
    setFeedback(null);
    setS21Seen([]);
    setS21Ready(null);
    setS21Pre(0);
    setS22Sel([]);
    setS22Link(null);
    setS23Goals({});
    setS23Why(null);
    setS23Res(null);
    setS24Text('');
    setS25Bk(null);
    setS25Al(null);
    setS25Kn(null);
    setS26Crit({ A: {}, B: {} });
    setS26Pick(null);
    setS26Checked(false);
    setS27Order([...FLOW_START]);
    setS27Checked(false);
    setS27DragIndex(null);
    setS27HoverIndex(null);
    setS28Ch(null);
    setS28Other('');
    setS28Why('');
    setS29Post(0);
    setS29Better([]);
    setS30Feel(null);
  };

  const moveFlowItem = (fromIndex: number, toIndex: number) => {
    if (
      mode === 'next' ||
      fromIndex === toIndex ||
      toIndex < 0 ||
      toIndex >= s27Order.length
    ) {
      return;
    }
    play('click');
    setS27Order((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
    setS27Checked(false);
    setFeedback(null);
  };

  const handleFlowPointerDown = (e: React.PointerEvent, index: number) => {
    if (mode === 'next' || e.button > 0) return;
    e.preventDefault();
    const el = e.currentTarget as HTMLElement;
    if (el.setPointerCapture) {
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // ignore if unsupported
      }
    }
    setS27DragIndex(index);
    setS27HoverIndex(index);
  };

  const handleFlowPointerMove = (e: React.PointerEvent) => {
    if (s27DragIndex === null) return;
    const hit = document
      .elementsFromPoint(e.clientX, e.clientY)
      .find((node) => node instanceof HTMLElement && node.dataset.flowIndex !== undefined) as
      | HTMLElement
      | undefined;
    if (hit && hit.dataset.flowIndex !== undefined) {
      const idx = Number(hit.dataset.flowIndex);
      if (!Number.isNaN(idx) && idx !== s27HoverIndex) {
        setS27HoverIndex(idx);
      }
    }
  };

  const handleFlowPointerEnd = (e: React.PointerEvent) => {
    if (s27DragIndex === null) return;
    const hit = document
      .elementsFromPoint(e.clientX, e.clientY)
      .find((node) => node instanceof HTMLElement && node.dataset.flowIndex !== undefined) as
      | HTMLElement
      | undefined;
    const target =
      hit && hit.dataset.flowIndex !== undefined
        ? Number(hit.dataset.flowIndex)
        : s27HoverIndex;
    if (target !== null && !Number.isNaN(target) && target !== s27DragIndex) {
      moveFlowItem(s27DragIndex, target);
    }
    setS27DragIndex(null);
    setS27HoverIndex(null);
  };

  const renderStage = () => {
    if (finished) {
      const starCount = score >= 85 ? 3 : score >= 65 ? 2 : 1;
      const diff = s29Post - s21Pre;
      const cc = s21Pre
        ? `${s21Pre} → ${s29Post} bintang${diff > 0 ? ` (naik ${diff})` : diff === 0 ? ' (tetap)' : ` (turun ${-diff})`}`
        : '-';
      const gateScenes: Array<{ label: string; sceneId: string }> = [
        { label: 'Menghubungkan konsep (S22)', sceneId: 'E6-S22' },
        { label: 'Representasi strategis (S23)', sceneId: 'E6-S23' },
        { label: 'Peran model (S24)', sceneId: 'E6-S24' },
        { label: 'Bukti dan alasan (S25)', sceneId: 'E6-S25' },
        { label: 'Perbandingan strategi (S26)', sceneId: 'E6-S26' },
        { label: 'Alur berpikir terpadu (S27)', sceneId: 'E6-S27' },
      ];

      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-violet-50 p-6 text-center">
          <CrownSvg lit={5} size={110} />
          <h3 className="font-display text-2xl font-extrabold text-slate-900">
            Integrated Thinking Crown Didapat!
          </h3>
          <p className="text-lg tracking-wider text-amber-500" aria-label={`${starCount} dari 3 bintang`}>
            {'★'.repeat(starCount)}
            <span className="text-slate-300">{'★'.repeat(3 - starCount)}</span>
          </p>
          <p className="max-w-lg text-sm leading-relaxed text-slate-700">
            Kamu menghubungkan konsep, memilih representasi, membangun model, menimbang strategi,
            memberi bukti, dan menilai dirimu sendiri. Itulah berpikir matematis terpadu.
          </p>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-300 bg-white px-5 py-2.5 text-base font-extrabold text-amber-900 shadow-xs">
            <Sparkles className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <span>Skor refleksi: {score} / 100</span>
          </div>
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white/95 p-4 text-left text-xs font-semibold text-slate-700">
            <p>
              <strong>Keyakinan diri:</strong> {cc}
            </p>
            <p className="mt-1">
              <strong>Tantangan utama:</strong> {challengeName}
            </p>
            <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {gateScenes.map((g) => {
                const lv = sceneLevels[g.sceneId];
                return (
                  <div
                    key={g.sceneId}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-2.5 py-1.5"
                  >
                    <span>{g.label}</span>
                    {lv != null && (
                      <span
                        className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                          lv === 2
                            ? 'bg-emerald-100 text-emerald-800'
                            : lv === 1
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {LVNAME[lv]}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S21') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-violet-200 bg-violet-50/75 px-4 py-3 text-sm font-bold text-violet-950">
            Ingat kembali misi 1 sampai 4. Apa yang telah kamu lakukan?
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {MISI.map((m) => {
              const seen = s21Seen.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={mode === 'next'}
                  aria-pressed={seen}
                  onClick={() => {
                    play('click');
                    setFeedback(null);
                    setS21Seen((prev) => (prev.includes(m.id) ? prev : [...prev, m.id]));
                  }}
                  className={`flex min-h-[76px] flex-col items-start justify-center gap-1 rounded-2xl border-2 p-3.5 text-left transition-all ${
                    seen
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-950 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-violet-300'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-xs font-extrabold">{m.n}</span>
                    {seen && <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />}
                  </div>
                  <span className="text-xs font-semibold text-slate-600">
                    {seen ? m.t : 'Ketuk untuk mengingat'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-600">
              Bagaimana kesiapanmu merefleksikan?
            </p>
            <div className="flex flex-col gap-2">
              {READY.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS21Ready(r.id);
                    setFeedback(null);
                  }}
                  className={`min-h-[44px] rounded-xl border-2 px-3.5 py-2 text-left text-sm font-bold transition-all ${
                    s21Ready === r.id
                      ? 'border-violet-500 bg-violet-50 text-violet-950'
                      : 'border-slate-200 bg-slate-50/60 text-slate-800 hover:border-violet-300'
                  }`}
                >
                  {r.t}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
            <p className="mb-2 text-sm font-extrabold text-slate-800">
              Di awal Episode 6, seberapa yakin kamu pada matematika?{' '}
              <span className="text-xs font-semibold text-slate-500">(1 bintang sampai 5 bintang)</span>
            </p>
            <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Keyakinan di awal Episode 6">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  disabled={mode === 'next'}
                  aria-checked={s21Pre === n}
                  aria-label={`${n} dari 5 bintang`}
                  onClick={() => {
                    play('star');
                    setS21Pre(n);
                    setFeedback(null);
                  }}
                  className={`min-h-[48px] rounded-xl border-2 text-xl font-bold transition-all ${
                    n <= s21Pre
                      ? 'border-amber-400 bg-amber-50 text-amber-500 shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-300 hover:border-amber-300'
                  }`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S22') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-violet-200 bg-violet-50/75 px-4 py-3 text-sm font-bold text-violet-950">
            Perhatikan: tidak semua kartu relevan untuk Episode 6.
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-600">
              Konsep yang kamu pakai
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {CONCEPTS.map((c) => {
                const selected = s22Sel.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={mode === 'next'}
                    onClick={() => {
                      play('click');
                      setFeedback(null);
                      setS22Sel((prev) =>
                        prev.includes(c.id) ? prev.filter((x) => x !== c.id) : [...prev, c.id],
                      );
                    }}
                    className={`flex min-h-[46px] items-center justify-between gap-2 rounded-xl border-2 px-3.5 py-2 text-left text-sm font-bold transition-all ${
                      selected
                        ? 'border-violet-500 bg-violet-50 text-violet-950'
                        : 'border-slate-200 bg-slate-50/50 text-slate-800 hover:border-violet-300'
                    }`}
                  >
                    <span>{c.t}</span>
                    {selected && <Check className="h-4 w-4 shrink-0 text-violet-700" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-600">
              Bagaimana konsep-konsep itu saling terhubung?
            </p>
            <div className="flex flex-col gap-2">
              {LINK.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS22Link(item.id);
                    setFeedback(null);
                  }}
                  className={`min-h-[48px] rounded-xl border-2 px-3.5 py-2.5 text-left text-sm font-bold transition-all ${
                    s22Link === item.id
                      ? 'border-violet-500 bg-violet-50 text-violet-950 shadow-xs'
                      : 'border-slate-200 bg-slate-50/50 text-slate-800 hover:border-violet-300'
                  }`}
                >
                  {item.t}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S23') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-violet-200 bg-violet-50/75 px-4 py-3 text-sm font-bold text-violet-950">
            Pecahan, desimal, visual, garis bilangan, dan simbol: masing-masing punya kekuatan.
          </div>

          <div className="flex flex-col gap-2.5">
            {GOALS.map((g, i) => {
              const status = s23Res ? s23Res[g.id] : undefined;
              return (
                <div
                  key={g.id}
                  className={`rounded-2xl border-2 p-3.5 ${
                    status === true
                      ? 'border-emerald-400 bg-emerald-50/70'
                      : status === false
                        ? 'border-rose-400 bg-rose-50/70'
                        : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between text-xs font-extrabold text-slate-600">
                    <span>Tujuan {i + 1}</span>
                    {status !== undefined && (
                      <span className={status ? 'text-emerald-700' : 'text-rose-700'}>
                        {status ? '✓ sesuai' : '✕ coba lagi'}
                      </span>
                    )}
                  </div>
                  <p className="mb-2 text-sm font-bold text-slate-900">{g.t}</p>
                  <select
                    aria-label={`Representasi untuk tujuan ${i + 1}`}
                    disabled={mode === 'next'}
                    value={s23Goals[g.id] ?? ''}
                    onChange={(e) => {
                      play('click');
                      const val = e.target.value;
                      setS23Goals((prev) => ({ ...prev, [g.id]: val }));
                      setS23Res((prev) => {
                        if (!prev) return null;
                        const next = { ...prev };
                        delete next[g.id];
                        return next;
                      });
                      setFeedback(null);
                    }}
                    className="min-h-[44px] w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-900 focus:border-violet-500 focus:outline-none"
                  >
                    <option value="">Pilih representasi…</option>
                    {REPS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.t}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-600">
              Mengapa tidak cukup satu representasi saja?
            </p>
            <div className="flex flex-col gap-2">
              {WHYREP.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS23Why(item.id);
                    setFeedback(null);
                  }}
                  className={`min-h-[48px] rounded-xl border-2 px-3.5 py-2.5 text-left text-sm font-bold transition-all ${
                    s23Why === item.id
                      ? 'border-violet-500 bg-violet-50 text-violet-950 shadow-xs'
                      : 'border-slate-200 bg-slate-50/50 text-slate-800 hover:border-violet-300'
                  }`}
                >
                  {item.t}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S24') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
            <BridgeSvg />
          </div>

          <div>
            <p className="mb-2 text-xs font-extrabold text-slate-700">
              Awalan kalimat <span className="font-semibold text-slate-500">· ketuk untuk memakai</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {ROLE_START.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS24Text((prev) => `${prev ? `${prev.trimEnd()} ` : ''}${s} `);
                    setFeedback(null);
                    window.requestAnimationFrame(() => role24Ref.current?.focus());
                  }}
                  className="min-h-[40px] rounded-xl border border-violet-300 bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-900 hover:bg-violet-100"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="role24-input" className="mb-1.5 block text-xs font-extrabold text-slate-700">
              Peran model menurutku
            </label>
            <textarea
              ref={role24Ref}
              id="role24-input"
              rows={4}
              disabled={mode === 'next'}
              value={s24Text}
              onChange={(e) => {
                setS24Text(e.target.value);
                setFeedback(null);
              }}
              placeholder="Tuliskan 2 sampai 3 kalimat…"
              className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
            />
            <p className="mt-1 text-xs font-semibold text-slate-500">{countWords(s24Text)} kata</p>
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S25') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm font-bold text-amber-950">
            <strong>Klaim:</strong> Wilayah A menerima 2,25 liter jus.
          </div>

          {[
            {
              legend: 'Bukti (data atau perhitungan)',
              items: BUKTI,
              value: s25Bk,
              setter: setS25Bk,
            },
            {
              legend: 'Alasan (penjelasan)',
              items: ALASAN,
              value: s25Al,
              setter: setS25Al,
            },
            {
              legend: 'Mengapa hasil perlu disertai bukti dan alasan?',
              items: KENAPA,
              value: s25Kn,
              setter: setS25Kn,
            },
          ].map((group) => (
            <div key={group.legend} className="rounded-2xl border border-slate-200 bg-white p-3.5">
              <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-600">
                {group.legend}
              </p>
              <div className="flex flex-col gap-2">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={mode === 'next'}
                    onClick={() => {
                      play('click');
                      group.setter(item.id);
                      setFeedback(null);
                    }}
                    className={`min-h-[46px] rounded-xl border-2 px-3.5 py-2 text-left text-sm font-bold transition-all ${
                      group.value === item.id
                        ? 'border-violet-500 bg-violet-50 text-violet-950 shadow-xs'
                        : 'border-slate-200 bg-slate-50/50 text-slate-800 hover:border-violet-300'
                    }`}
                  >
                    {item.t}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (scene.id === 'E6-S26') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-violet-200 bg-violet-50/75 px-4 py-3 text-sm font-bold text-violet-950">
            Soalnya: bagi 7,5 L jus. Sebanyak 2/5 dipakai bersama, sisanya dibagi ke tiga wilayah
            dengan rasio 3 : 2 : 1.
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {(['A', 'B'] as const).map((k) => (
              <div key={k} className="rounded-2xl border border-slate-200 bg-white p-3.5">
                <p className="text-sm font-extrabold text-slate-900">{STRATS[k].t}</p>
                <p className="mt-1 mb-3 text-xs font-medium leading-relaxed text-slate-600">
                  {STRATS[k].d}
                </p>
                <div className="flex flex-col gap-2">
                  {STRAT_CRIT.map((c) => {
                    const checked = Boolean(s26Crit[k][c.id]);
                    const rowStatus = s26Checked
                      ? Boolean(checked) === Boolean(STRATS[k].ok[c.id])
                      : null;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        disabled={mode === 'next'}
                        aria-pressed={checked}
                        onClick={() => {
                          play('click');
                          setS26Checked(false);
                          setFeedback(null);
                          setS26Crit((prev) => ({
                            ...prev,
                            [k]: {
                              ...prev[k],
                              [c.id]: !prev[k][c.id],
                            },
                          }));
                        }}
                        className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition-all ${
                          rowStatus === true
                            ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                            : rowStatus === false
                              ? 'border-rose-400 bg-rose-50 text-rose-950'
                              : checked
                                ? 'border-violet-500 bg-violet-50 text-violet-950'
                                : 'border-slate-200 bg-slate-50/50 text-slate-800 hover:border-violet-300'
                        }`}
                      >
                        <span>{c.t}</span>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                            checked
                              ? 'border-violet-600 bg-violet-600 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-600">
              Strategi mana yang lebih baik untuk soal ini?
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(['A', 'B'] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS26Pick(id);
                    setFeedback(null);
                  }}
                  className={`min-h-[46px] rounded-xl border-2 px-4 py-2 text-left text-sm font-bold transition-all ${
                    s26Pick === id
                      ? 'border-violet-500 bg-violet-50 text-violet-950 shadow-xs'
                      : 'border-slate-200 bg-slate-50/50 text-slate-800 hover:border-violet-300'
                  }`}
                >
                  Strategi {id}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S27') {
      return (
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl border border-violet-200 bg-violet-50/75 px-4 py-3 text-sm font-bold text-violet-950">
            Delapan langkah berikut sedang acak. Susun menjadi alur yang runtut.
          </div>

          <ol className="flex flex-col gap-2">
            {s27Order.map((id, i) => {
              const f = FLOW.find((x) => x.id === id)!;
              const isOk = s27Checked ? FLOW[i].id === id : null;
              const isDragging = s27DragIndex === i;
              const isHover = s27HoverIndex === i && s27DragIndex !== null && s27DragIndex !== i;

              return (
                <li
                  key={id}
                  data-flow-index={i}
                  className={`flex min-h-[52px] items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2 transition-all ${
                    isDragging
                      ? 'scale-[0.99] border-violet-500 bg-violet-100 shadow-md'
                      : isHover
                        ? 'border-dashed border-violet-500 bg-violet-50'
                        : isOk === true
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                          : isOk === false
                            ? 'border-rose-400 bg-rose-50 text-rose-950'
                            : 'border-slate-200 bg-white text-slate-900'
                  }`}
                >
                  <div
                    onPointerDown={(e) => handleFlowPointerDown(e, i)}
                    onPointerMove={handleFlowPointerMove}
                    onPointerUp={handleFlowPointerEnd}
                    onPointerCancel={handleFlowPointerEnd}
                    className={`flex flex-1 select-none items-center gap-2.5 touch-none ${
                      mode === 'next' ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <GripVertical className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-extrabold text-violet-800">
                      {i + 1}
                    </span>
                    <span className="text-sm font-bold">{f.t}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={mode === 'next' || i === 0}
                      aria-label={`Naikkan ${f.t}`}
                      onClick={() => moveFlowItem(i, i - 1)}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={mode === 'next' || i === s27Order.length - 1}
                      aria-label={`Turunkan ${f.t}`}
                      onClick={() => moveFlowItem(i, i + 1)}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      );
    }

    if (scene.id === 'E6-S28') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-violet-200 bg-violet-50/75 px-4 py-3 text-sm font-bold text-violet-950">
            Memilih bagian yang sulit bukan tanda lemah. Itu tanda kamu mengenal dirimu.
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-600">
              Pilih satu tantangan utama
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {TANT.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS28Ch(t.id);
                    setFeedback(null);
                  }}
                  className={`min-h-[44px] rounded-xl border-2 px-3.5 py-2 text-left text-sm font-bold transition-all ${
                    s28Ch === t.id
                      ? 'border-violet-500 bg-violet-50 text-violet-950'
                      : 'border-slate-200 bg-slate-50/50 text-slate-800 hover:border-violet-300'
                  }`}
                >
                  {t.t}
                </button>
              ))}
            </div>

            {s28Ch === 't8' && (
              <div className="mt-3">
                <label htmlFor="oth28-input" className="mb-1 block text-xs font-extrabold text-slate-700">
                  Tuliskan tantanganmu
                </label>
                <input
                  id="oth28-input"
                  type="text"
                  disabled={mode === 'next'}
                  value={s28Other}
                  onChange={(e) => {
                    setS28Other(e.target.value);
                    setFeedback(null);
                  }}
                  placeholder="Tulis tantangan utama..."
                  className="min-h-[44px] w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-violet-500 focus:outline-none"
                />
              </div>
            )}
          </div>

          <div>
            <p className="mb-2 text-xs font-extrabold text-slate-700">Awalan kalimat</p>
            <div className="flex flex-wrap gap-2">
              {WHY_START.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={mode === 'next'}
                  onClick={() => {
                    play('click');
                    setS28Why((prev) => `${prev ? `${prev.trimEnd()} ` : ''}${s} `);
                    setFeedback(null);
                    window.requestAnimationFrame(() => why28Ref.current?.focus());
                  }}
                  className="min-h-[40px] rounded-xl border border-violet-300 bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-900 hover:bg-violet-100"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="why28-input" className="mb-1.5 block text-xs font-extrabold text-slate-700">
              Alasanku
            </label>
            <textarea
              ref={why28Ref}
              id="why28-input"
              rows={3}
              disabled={mode === 'next'}
              value={s28Why}
              onChange={(e) => {
                setS28Why(e.target.value);
                setFeedback(null);
              }}
              placeholder="Tuliskan alasanmu…"
              className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
            />
            <p className="mt-1 text-xs font-semibold text-slate-500">{countWords(s28Why)} kata</p>
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S29') {
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-violet-200 bg-violet-50/75 px-4 py-3 text-sm font-bold text-violet-950">
            Perasaanmu valid. Tidak ada angka yang salah.
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
            <p className="mb-2 text-sm font-extrabold text-slate-800">Keyakinanku sekarang</p>
            <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Keyakinan sekarang">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  disabled={mode === 'next'}
                  aria-checked={s29Post === n}
                  aria-label={`${n} dari 5 bintang`}
                  onClick={() => {
                    play('star');
                    setS29Post(n);
                    setFeedback(null);
                  }}
                  className={`min-h-[48px] rounded-xl border-2 text-xl font-bold transition-all ${
                    n <= s29Post
                      ? 'border-amber-400 bg-amber-50 text-amber-500 shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-300 hover:border-amber-300'
                  }`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          <div
            aria-label="Perbandingan keyakinan awal dan sekarang"
            className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs font-bold text-slate-700"
          >
            {[
              { label: 'Awal Episode 6', val: s21Pre },
              { label: 'Sekarang', val: s29Post },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-3">
                <span className="w-28 shrink-0">{row.label}</span>
                <div className="flex flex-1 items-center gap-2">
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 to-violet-500 transition-all"
                      style={{ width: `${(row.val / 5) * 100}%` }}
                    />
                  </div>
                  <span className="w-20 text-right">
                    {row.val ? `${row.val} bintang` : 'belum dinilai'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-600">
              Apa yang terasa lebih baik dibanding awal Episode 6?
            </p>
            <div className="flex flex-col gap-2">
              {BETTER.map((b) => {
                const selected = s29Better.includes(b.id);
                return (
                  <button
                    key={b.id}
                    type="button"
                    disabled={mode === 'next'}
                    onClick={() => {
                      play('click');
                      setFeedback(null);
                      setS29Better((prev) =>
                        prev.includes(b.id) ? prev.filter((x) => x !== b.id) : [...prev, b.id],
                      );
                    }}
                    className={`flex min-h-[46px] items-center justify-between gap-2 rounded-xl border-2 px-3.5 py-2 text-left text-sm font-bold transition-all ${
                      selected
                        ? 'border-violet-500 bg-violet-50 text-violet-950'
                        : 'border-slate-200 bg-slate-50/50 text-slate-800 hover:border-violet-300'
                    }`}
                  >
                    <span>{b.t}</span>
                    {selected && <Check className="h-4 w-4 shrink-0 text-violet-700" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    // E6-S30
    const recapRows: Array<{ gate: string; title: string; sceneId: string }> = [
      { gate: 'connect', title: 'Menghubungkan beberapa konsep', sceneId: 'E6-S22' },
      { gate: 'rep', title: 'Menggunakan representasi secara strategis', sceneId: 'E6-S23' },
      { gate: 'model', title: 'Membangun model sesuai konteks', sceneId: 'E6-S24' },
      { gate: 'strategy', title: 'Memilih, melaksanakan, dan mengevaluasi strategi', sceneId: 'E6-S26' },
      { gate: 'reason', title: 'Memberikan alasan, bukti, dan validasi', sceneId: 'E6-S25' },
      { gate: 'integrate', title: 'Mengintegrasikan seluruh proses berpikir', sceneId: 'E6-S27' },
    ];

    return (
      <div className="flex flex-col gap-4">
        <div className="rounded-2xl border border-violet-200 bg-violet-50/75 px-4 py-3 text-sm font-bold text-violet-950">
          Rangkuman capaian Episode 6. Setiap butir menunjukkan seberapa kuat refleksimu pada adegan
          terkait.
        </div>

        <ul className="flex flex-col gap-2">
          {recapRows.map((row) => {
            const done = passed.has(row.gate);
            const lv = sceneLevels[row.sceneId];
            return (
              <li
                key={row.gate}
                className={`flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-sm font-bold ${
                  done
                    ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  {done && <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />}
                  <span>{row.title}</span>
                </div>
                {lv != null && (
                  <span
                    className={`shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${
                      lv === 2
                        ? 'bg-emerald-100 text-emerald-800'
                        : lv === 1
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {LVNAME[lv]}
                  </span>
                )}
              </li>
            );
          })}
        </ul>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
          <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-600">
            Apa pesan utamamu dari Episode 6?
          </p>
          <div className="flex flex-col gap-2">
            {FEEL.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={mode === 'next'}
                onClick={() => {
                  play('click');
                  setS30Feel(item.id);
                  setFeedback(null);
                }}
                className={`min-h-[48px] rounded-xl border-2 px-3.5 py-2.5 text-left text-sm font-bold transition-all ${
                  s30Feel === item.id
                    ? 'border-violet-500 bg-violet-50 text-violet-950 shadow-xs'
                    : 'border-slate-200 bg-slate-50/50 text-slate-800 hover:border-violet-300'
                }`}
              >
                {item.t}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const completedCount = finished ? 10 : sceneIndex + (mode === 'next' ? 1 : 0);
  const litGems = Math.floor(completedCount / 2);

  return (
    <MissionShell
      missionBadge="EPISODE 6 · REFLEKSI"
      missionTitle="The Chamber of Integrated Wisdom · Ruang Kebijaksanaan Terpadu"
      missionSubtitle="Merefleksikan keterpaduan konsep, representasi, model, strategi, penalaran, dan validasi serta perubahan keyakinan diri setelah menyelesaikan seluruh tantangan Episode 6."
      stageLabel={finished ? 'REFLEKSI SELESAI' : scene.tag}
      stageTip={finished ? 'Integrated Thinking Crown didapat' : scene.stageHint}
      stageFooter="Musik tenang mengiringi ruang refleksi · Tidak ada jawaban yang memalukan"
      sceneLabel={finished ? 'MAHKOTA' : `ADEGAN ${scene.id.replace('E6-', '')}`}
      progressLabel={
        finished ? `Selesai · Skor ${score}` : `${sceneIndex + 1} dari ${SCENES.length} · Skor ${score}`
      }
      progressPercent={(completedCount / SCENES.length) * 100}
      sceneIcon={scene.icon}
      kicker={finished ? 'REFLEKSI SELESAI' : scene.tag}
      title={finished ? 'Episode 6 Selesai!' : scene.title}
      description={
        finished
          ? 'Bintang menunjukkan kedalaman refleksi, bukan kecepatan atau benar-salah.'
          : scene.ins
      }
      feedback={feedback}
      actionLabel={
        finished
          ? 'Kembali ke peta misi'
          : mode === 'next'
            ? sceneIndex < SCENES.length - 1
              ? `Lanjut ke ${SCENES[sceneIndex + 1].id}`
              : 'Lihat hasil refleksi'
            : sceneIndex === SCENES.length - 1
              ? 'Selesaikan refleksi'
              : 'Periksa refleksiku'
      }
      onAction={handleAction}
      onRestart={handleRestart}
      onBackToMap={onBackToMap}
      showBackToMapButton
      tinyNote="Refleksi boleh diperkuat satu kali. Tidak ada jawaban yang memalukan."
      stageContent={renderStage()}
      panelExtras={
        <div className="flex flex-col gap-3">
          <NpcDialogCard
            avatar={scene.avatar}
            speaker={scene.speaker}
            text={
              finished
                ? 'Kamu menghubungkan konsep, memilih representasi, membangun model, menimbang strategi, memberi bukti, dan menilai dirimu sendiri. Itulah berpikir matematis terpadu.'
                : mode === 'next'
                  ? scene.sayDone
                  : scene.say
            }
          />
          {!finished && mode === 'check' && (
            <HintButtonPanel hintText={hintText} onAskHint={handleHint} />
          )}
          <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5">
            <CrownSvg lit={litGems} size={54} />
            <div className="text-xs font-bold text-amber-950">
              <p className="font-extrabold">Integrated Thinking Crown</p>
              <p className="text-amber-800">{completedCount} dari 10 adegan refleksi</p>
            </div>
          </div>
          <DidacticalGatePanel
            title="Rangkuman Capaian Episode 6"
            items={GATE_ITEMS}
            passedIds={passed}
          />
        </div>
      }
    />
  );
}
