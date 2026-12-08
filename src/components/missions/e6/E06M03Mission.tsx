import { useState } from 'react';
import { ArrowRight, Check, Square, SquareCheck, Sparkles, Star, X } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';
import { WrongAttempt } from '../../../types/game';
import { MissionShell } from '../e1/MissionShell';
import { DidacticalGatePanel, NpcDialogCard, StackedFrac } from '../e3/FractionVisuals';
import { approxEq, EmblemSvg, HintButtonPanel, parseFlexNum, RibbonSvg } from './E06Visuals';

interface E06M03MissionProps {
  onComplete: (score: number, summary: string, competencies: string[]) => void;
  onRecordWrong: (attempt: Omit<WrongAttempt, 'answeredAt'>) => void;
  onBackToMap: () => void;
  onNextMission?: () => void;
}

const SCENES = [
  {
    id: 'E6-S11',
    tag: 'OPTIONS',
    speaker: 'Pandai Besi Strategi',
    title: 'Satu tujuan, banyak strategi',
    say: 'Selamat datang di Bengkel Strategi! Satu masalah bisa ditempa dengan lebih dari satu cara. Lihat dua strategi ini.',
    sayDone: 'Dua jalan, satu tujuan. Memilih dengan alasan adalah tanda perencana yang baik.',
    ins: 'Jelajahi Strategi A dan B, lalu pilih strategi awal beserta alasannya.',
    stageHint: 'Jelajahi dua strategi',
    gates: [] as string[],
  },
  {
    id: 'E6-S12',
    tag: 'PLAN',
    speaker: 'Pandai Besi Strategi',
    title: 'Susun rencana strategi',
    say: 'Sebelum menghitung, susun rencana penyelesaianmu! Pandai besi yang baik merancang dulu sebelum memukul.',
    sayDone: 'Rencana yang rapi memudahkan setiap langkah. Sekarang kita tempa rencanamu.',
    ins: 'Lengkapi kelima bagian rencana sesuai strategi pilihanmu.',
    stageHint: 'Isi Rencana Strategiku',
    gates: ['plan'],
  },
  {
    id: 'E6-S13',
    tag: 'EXECUTE',
    speaker: 'Pandai Besi Strategi',
    title: 'Laksanakan dan pantau',
    say: 'Laksanakan rencanamu dan pantau setiap langkahnya! Apakah hasil sementara masih masuk akal?',
    sayDone: 'Setiap hasil kamu periksa sebelum melangkah lagi. Begitulah strategi dijaga tetap di jalurnya.',
    ins: 'Hitung tahap demi tahap, lalu periksa kewajaran setiap hasil.',
    stageHint: 'Hitung dan pantau',
    gates: ['execute', 'monitor'],
  },
  {
    id: 'E6-S14',
    tag: 'COMPARE',
    speaker: 'Pandai Besi Strategi',
    title: 'Bandingkan dan tingkatkan',
    say: 'Bandingkan Strategi A dan Strategi B. Manakah yang lebih efektif untuk masalah ini? Berikan alasanmu!',
    sayDone: 'Membandingkan dengan beberapa kriteria membuat pilihanmu bisa dipertanggungjawabkan.',
    ins: 'Isi tabel perbandingan, lalu pilih strategi terbaik dan alasannya.',
    stageHint: 'Isi tabel lalu pilih strategi',
    gates: ['choose'],
  },
  {
    id: 'E6-S15',
    tag: 'REFLECT',
    speaker: 'Pandai Besi Strategi',
    title: 'Refleksi Misi 3',
    say: 'Mari refleksikan pengalamanmu di Misi 3! Tidak ada jawaban yang menghakimi.',
    sayDone: 'Terima kasih sudah merefleksikannya. Strategy Forge Emblem kini milikmu.',
    ins: 'Jawab ketiga pertanyaan refleksi berikut sesuai pemikiranmu.',
    stageHint: 'Jawab tiga pertanyaan refleksi',
    gates: [] as string[],
  },
] as const;

const GATE_ITEMS = [
  { id: 'plan', text: 'Menyusun rencana strategi (S12)' },
  { id: 'execute', text: 'Melaksanakan perhitungan terstruktur (S13)' },
  { id: 'monitor', text: 'Memantau kewajaran hasil sementara (S13)' },
  { id: 'compare', text: 'Membandingkan dua strategi dengan kriteria (S14)' },
  { id: 'choose', text: 'Memilih strategi efektif disertai alasan (S14)' },
] as const;

interface StratStep {
  id: string;
  title: string;
  plan: string;
  rib: number;
  hint: string;
  pass: string;
  test: (vals: { a: string; n: string; d: string }) => { ok?: boolean; fmt?: boolean; msg?: string };
  mon: {
    q: string;
    opts: ReadonlyArray<{ id: string; t: string; ok?: boolean; fb?: string }>;
  };
}

const STRAT_DATA: Record<
  'A' | 'B',
  {
    id: 'A' | 'B';
    name: string;
    sub: string;
    rep: 'desimal' | 'pecahan';
    badge: string;
    outline: string[];
    orderIds: string[];
    steps: StratStep[];
  }
> = {
  A: {
    id: 'A',
    name: 'Strategi A',
    sub: 'Ubah ke desimal',
    rep: 'desimal',
    badge: '0,75',
    outline: ['Ubah ¾ menjadi 0,75', 'Hitung seluruh langkah dengan bilangan desimal'],
    orderIds: ['a3', 'a1', 'a2'],
    steps: [
      {
        id: 'a1',
        title: 'Panjang pita untuk hiasan A',
        plan: 'Ubah ¾ menjadi 0,75, lalu hitung 2,4 × 0,75 untuk panjang hiasan A',
        rib: 1,
        hint: 'Tiga perempat dari 2,4: ubah ¾ ke 0,75, lalu kalikan dengan 2,4.',
        pass: 'Benar: 2,4 × 0,75 = 1,8 m.',
        test: (v) => {
          const x = parseFlexNum(v.a);
          if (Number.isNaN(x)) return { fmt: true };
          if (approxEq(x, 1.8)) return { ok: true };
          if (approxEq(x, 3.2)) {
            return {
              msg: 'Hasil itu lebih panjang dari pita (2,4 m). "Tiga perempat dari" berarti dikali, bukan dibagi.',
            };
          }
          if (approxEq(x, 0.6)) {
            return {
              msg: '0,6 m adalah sisa pita (seperempat bagian). Di tahap ini yang dicari bagian untuk hiasan A.',
            };
          }
          if (x > 2.4) {
            return {
              msg: 'Hasil sementara ini lebih panjang dari pita 2,4 m. Apakah itu mungkin?',
            };
          }
          return {
            msg: 'Coba periksa kembali: hiasan A harus lebih kecil dari 2,4 m. Hitung 2,4 × 0,75.',
          };
        },
        mon: {
          q: 'Hiasan A = 1,8 m. Apakah hasil sementara ini masih masuk akal?',
          opts: [
            {
              id: 'x1',
              t: 'Tidak masuk akal: hiasan A seharusnya lebih panjang dari pita semula.',
              fb: 'Bagian pita tidak mungkin lebih panjang dari seluruh pita (2,4 m).',
            },
            {
              id: 'ok',
              ok: true,
              t: 'Masuk akal: 1,8 m lebih kecil dari 2,4 m dan lebih dari separuh pita, sesuai dengan ¾ bagian.',
            },
            {
              id: 'x2',
              t: 'Tidak perlu dicek, hitungannya pasti benar.',
              fb: 'Memeriksa kewajaran menangkap salah hitung yang tidak terasa. Bandingkan dulu dengan 2,4 m.',
            },
          ],
        },
      },
      {
        id: 'a2',
        title: 'Sisa pita',
        plan: 'Kurangkan panjang hiasan A dari 2,4 m untuk mendapat sisa pita',
        rib: 2,
        hint: 'Sisa = pita semula dikurangi bagian hiasan A: 2,4 − 1,8.',
        pass: 'Benar: sisa pita 0,6 m.',
        test: (v) => {
          const x = parseFlexNum(v.a);
          if (Number.isNaN(x)) return { fmt: true };
          if (approxEq(x, 0.6)) return { ok: true };
          if (approxEq(x, 4.2)) {
            return {
              msg: 'Itu hasil menjumlahkan. Sisa berarti pita semula dikurangi bagian yang sudah terpakai.',
            };
          }
          if (approxEq(x, 1.8)) return { msg: '1,8 m adalah panjang hiasan A. Sisa = 2,4 − 1,8.' };
          if (x > 2.4) {
            return { msg: 'Sisa pita tidak mungkin lebih panjang dari pita semula (2,4 m).' };
          }
          return { msg: 'Sisa harus lebih kecil dari 2,4 m. Hitung 2,4 − 1,8.' };
        },
        mon: {
          q: 'Sisa pita = 0,6 m. Apakah hasil sementara ini masih masuk akal?',
          opts: [
            {
              id: 'ok',
              ok: true,
              t: 'Masuk akal: ¾ bagian terpakai, jadi sisanya ¼ bagian, dan ¼ dari 2,4 m memang 0,6 m.',
            },
            {
              id: 'x1',
              t: 'Tidak masuk akal: sisa seharusnya lebih panjang dari hiasan A.',
              fb: 'Hiasan A mengambil ¾ pita, jadi sisanya hanya ¼ dan pasti lebih pendek.',
            },
            {
              id: 'x2',
              t: 'Tidak perlu dicek, hitungannya pasti benar.',
              fb: 'Cek singkat: ¾ terpakai berarti sisa ¼. Apakah 0,6 m sama dengan ¼ dari 2,4 m?',
            },
          ],
        },
      },
      {
        id: 'a3',
        title: 'Banyak potongan',
        plan: 'Bagi sisa pita dengan 0,3 untuk mendapat banyak potongan',
        rib: 3,
        hint: 'Berapa kali 0,3 muat dalam 0,6? Cek balik dengan perkalian.',
        pass: 'Benar: 0,6 ÷ 0,3 = 2 potongan.',
        test: (v) => {
          const x = parseFlexNum(v.a);
          if (Number.isNaN(x)) return { fmt: true };
          if (approxEq(x, 2)) return { ok: true };
          if (approxEq(x, 0.18)) {
            return { msg: 'Itu hasil perkalian. Pertanyaannya: berapa kali 0,3 muat dalam 0,6?' };
          }
          if (approxEq(x, 20)) return { msg: 'Perhatikan letak koma: 0,6 ÷ 0,3 sama dengan 6 ÷ 3.' };
          if (approxEq(x, 0.5)) return { msg: 'Cek balik: 0,5 × 0,3 = 0,15, bukan 0,6.' };
          return { msg: 'Cek balik: banyak potongan × 0,3 harus sama dengan sisa pita 0,6 m.' };
        },
        mon: {
          q: 'Banyak potongan = 2. Apakah hasil sementara ini masih masuk akal?',
          opts: [
            {
              id: 'x1',
              t: 'Masuk akal, karena hasil pembagian selalu lebih kecil dari bilangan yang dibagi.',
              fb: 'Tidak selalu: 0,6 ÷ 0,3 = 2, lebih besar dari 0,6. Membagi dengan bilangan kurang dari 1 justru memperbesar hasil.',
            },
            {
              id: 'x2',
              t: 'Tidak masuk akal: banyak potongan harus berupa pecahan.',
              fb: 'Banyak potongan boleh bilangan bulat. Cek balik dengan perkalian.',
            },
            {
              id: 'ok',
              ok: true,
              t: 'Masuk akal: 2 potongan × 0,3 m = 0,6 m, sama dengan sisa pita.',
            },
          ],
        },
      },
    ],
  },
  B: {
    id: 'B',
    name: 'Strategi B',
    sub: 'Gunakan pecahan',
    rep: 'pecahan',
    badge: '12/5',
    outline: ['Ubah 2,4 menjadi 12/5 dan 0,3 menjadi 3/10', 'Hitung seluruh langkah dengan pecahan'],
    orderIds: ['b3', 'b1', 'b4', 'b2'],
    steps: [
      {
        id: 'b1',
        title: 'Ubah 2,4 ke pecahan',
        plan: 'Ubah 2,4 menjadi pecahan (12/5) dan 0,3 menjadi 3/10',
        rib: 0,
        hint: '2,4 = 2 + 4/10 = 24/10. Boleh disederhanakan menjadi 12/5.',
        pass: 'Benar: 2,4 = 12/5 (sama dengan 24/10).',
        test: (v) => {
          const n = parseFlexNum(v.n);
          const d = parseFlexNum(v.d);
          if (Number.isNaN(n) || Number.isNaN(d) || d === 0) return { fmt: true };
          if (approxEq(n / d, 2.4)) return { ok: true };
          if (approxEq(n / d, 0.24)) {
            return {
              msg: 'Itu bernilai 0,24. Ingat 2,4 = 2 4/10, jadi penyebutnya 10, bukan 100.',
            };
          }
          if (n < d) {
            return {
              msg: 'Nilai itu kurang dari 1. Padahal 2,4 lebih dari 1, jadi pembilang harus lebih besar dari penyebut.',
            };
          }
          return { msg: 'Ingat: 2,4 = 2 4/10 = (2 × 10 + 4)/10 = 24/10 = 12/5.' };
        },
        mon: {
          q: '2,4 = 12/5. Apakah konversi ini masih masuk akal?',
          opts: [
            {
              id: 'x1',
              t: 'Tidak masuk akal: pecahan selalu lebih kecil dari 1.',
              fb: 'Pecahan yang pembilangnya lebih besar dari penyebut bernilai lebih dari 1.',
            },
            {
              id: 'x2',
              t: 'Tidak perlu dicek, mengubah bentuk pasti benar.',
              fb: 'Konversi sering keliru pada penyebut. Cek: 12 ÷ 5 harus 2,4.',
            },
            {
              id: 'ok',
              ok: true,
              t: 'Masuk akal: 12 ÷ 5 = 2,4, jadi nilainya tidak berubah, hanya bentuknya.',
            },
          ],
        },
      },
      {
        id: 'b2',
        title: 'Panjang pita untuk hiasan A',
        plan: 'Kalikan ¾ × 12/5 untuk panjang hiasan A',
        rib: 1,
        hint: 'Kalikan pembilang dengan pembilang dan penyebut dengan penyebut: (3 × 12)/(4 × 5), lalu sederhanakan.',
        pass: 'Benar: ¾ × 12/5 = 9/5 m (sama dengan 1,8 m).',
        test: (v) => {
          const x = parseFlexNum(v.a);
          if (Number.isNaN(x)) return { fmt: true };
          if (approxEq(x, 1.8)) return { ok: true };
          if (approxEq(x, 3.15)) {
            return { msg: 'Itu hasil menjumlahkan. "¾ dari" berarti dikali.' };
          }
          if (x > 2.4) {
            return {
              msg: 'Hasil sementara ini lebih panjang dari pita 2,4 m. Apakah itu mungkin?',
            };
          }
          return {
            msg: 'Kalikan pembilang dengan pembilang dan penyebut dengan penyebut: (3 × 12)/(4 × 5), lalu sederhanakan.',
          };
        },
        mon: {
          q: 'Hiasan A = 9/5 m. Apakah hasil sementara ini masih masuk akal?',
          opts: [
            {
              id: 'ok',
              ok: true,
              t: 'Masuk akal: 9/5 m = 1,8 m, lebih kecil dari 2,4 m, dan sama dengan hasil Strategi A.',
            },
            {
              id: 'x1',
              t: 'Tidak masuk akal: 9/5 lebih besar dari 12/5.',
              fb: 'Penyebutnya sama (5), jadi 9/5 lebih kecil dari 12/5 karena 9 kurang dari 12.',
            },
            {
              id: 'x2',
              t: 'Tidak perlu dicek, hitungannya pasti benar.',
              fb: 'Bandingkan dengan panjang pita: apakah 9/5 m lebih kecil dari 12/5 m?',
            },
          ],
        },
      },
      {
        id: 'b3',
        title: 'Sisa pita',
        plan: 'Kurangkan hiasan A dari 12/5 untuk mendapat sisa pita',
        rib: 2,
        hint: 'Penyebut sudah sama, kurangkan pembilangnya saja: 12 − 9.',
        pass: 'Benar: sisa pita 3/5 m (sama dengan 0,6 m).',
        test: (v) => {
          const x = parseFlexNum(v.a);
          if (Number.isNaN(x)) return { fmt: true };
          if (approxEq(x, 0.6)) return { ok: true };
          if (approxEq(x, 4.2)) return { msg: 'Itu hasil menjumlahkan (21/5). Sisa berarti dikurangi.' };
          if (approxEq(x, 1.8)) return { msg: '9/5 adalah panjang hiasan A. Sisa = 12/5 − 9/5.' };
          return { msg: 'Penyebut sudah sama, kurangkan pembilangnya saja: 12 − 9.' };
        },
        mon: {
          q: 'Sisa pita = 3/5 m. Apakah hasil sementara ini masih masuk akal?',
          opts: [
            {
              id: 'x1',
              t: 'Tidak masuk akal: sisa seharusnya lebih besar dari 9/5 m.',
              fb: 'Sisa pita lebih pendek dari bagian yang terpakai (¼ berbanding ¾).',
            },
            {
              id: 'ok',
              ok: true,
              t: 'Masuk akal: 3/5 m = 0,6 m, sama dengan seperempat dari 2,4 m.',
            },
            {
              id: 'x2',
              t: 'Tidak perlu dicek, hitungannya pasti benar.',
              fb: 'Cek singkat: ¾ terpakai berarti sisa ¼. Apakah 3/5 sama dengan ¼ dari 12/5?',
            },
          ],
        },
      },
      {
        id: 'b4',
        title: 'Banyak potongan',
        plan: 'Bagi sisa pita dengan 3/10 untuk mendapat banyak potongan',
        rib: 3,
        hint: 'Bagi pecahan = kalikan dengan kebalikannya: 3/5 × 10/3.',
        pass: 'Benar: 3/5 ÷ 3/10 = 2 potongan.',
        test: (v) => {
          const x = parseFlexNum(v.a);
          if (Number.isNaN(x)) return { fmt: true };
          if (approxEq(x, 2)) return { ok: true };
          if (approxEq(x, 0.18)) {
            return {
              msg: 'Itu hasil perkalian (9/50). Pertanyaannya: berapa kali 3/10 muat dalam 3/5?',
            };
          }
          if (approxEq(x, 0.5)) {
            return { msg: 'Itu hasil 3/10 ÷ 3/5. Urutan pembagiannya tertukar.' };
          }
          return { msg: 'Bagi pecahan = kalikan dengan kebalikannya: 3/5 × 10/3.' };
        },
        mon: {
          q: 'Banyak potongan = 2. Apakah hasil sementara ini masih masuk akal?',
          opts: [
            {
              id: 'x1',
              t: 'Masuk akal, karena membagi pecahan dengan pecahan selalu menghasilkan pecahan.',
              fb: 'Tidak selalu: 3/5 ÷ 3/10 = 2, bilangan bulat.',
            },
            {
              id: 'ok',
              ok: true,
              t: 'Masuk akal: 2 × 3/10 m = 6/10 m = 3/5 m, sama dengan sisa pita.',
            },
            {
              id: 'x2',
              t: 'Tidak perlu dicek, hitungannya pasti benar.',
              fb: 'Cek balik: banyak potongan × 3/10 harus sama dengan sisa pita.',
            },
          ],
        },
      },
    ],
  },
};

const VALID11 = [
  { id: 'a', t: 'Hanya Strategi A yang bisa menghasilkan jawaban benar.' },
  { id: 'b', t: 'Hanya Strategi B yang bisa menghasilkan jawaban benar.' },
  { id: 'both', t: 'Strategi A dan B sama-sama bisa menghasilkan jawaban benar.' },
] as const;

const REASON11 = [
  { id: 's1', t: 'Angka pada soal (2,4 dan 0,3) sudah berbentuk desimal.' },
  { id: 's2', t: 'Ada pecahan ¾ pada soal, jadi aku ingin tetap memakai pecahan.' },
  { id: 's3', t: 'Aku lebih terbiasa dengan cara ini.' },
  { id: 's4', t: 'Asal pilih saja.' },
] as const;

const GOALS = [
  { id: 'g1', t: 'Mencari banyak potongan pita 0,3 m dari sisa pita' },
  { id: 'g2', t: 'Mencari panjang pita untuk hiasan A' },
  { id: 'g3', t: 'Mencari sisa pita setelah hiasan A dibuat' },
] as const;

const CONCEPTS = [
  { id: 'c1', ok: true, t: 'Perkalian (bagian pita untuk hiasan A)' },
  { id: 'c2', ok: true, t: 'Pengurangan (sisa pita)' },
  { id: 'c3', ok: true, t: 'Pembagian (banyak potongan)' },
  { id: 'c4', ok: false, t: 'Penjumlahan panjang pita' },
  { id: 'c5', ok: false, t: 'Luas persegi panjang' },
] as const;

const REPS = [
  { id: 'desimal', t: 'Desimal' },
  { id: 'pecahan', t: 'Pecahan' },
  { id: 'area', t: 'Model area' },
] as const;

const VALIDS = [
  {
    id: 'v1',
    ok: true,
    t: 'Cek balik: banyak potongan × panjang tiap potongan harus sama dengan sisa pita, dan hiasan A + sisa = pita semula.',
  },
  { id: 'v2', ok: true, t: 'Cek kewajaran: hasil tiap tahap harus lebih kecil dari 2,4 m.' },
  { id: 'v3', ok: false, t: 'Tidak perlu dicek, langsung yakin.' },
] as const;

const ROWS14 = [
  { id: 'hasil', t: 'Hasil benar', kind: 'tf' },
  { id: 'langkah', t: 'Jumlah langkah', kind: 'num' },
  { id: 'mudah', t: 'Kemudahan perhitungan', kind: 'star' },
  { id: 'jelas', t: 'Kejelasan alasan', kind: 'star' },
  { id: 'konteks', t: 'Kesesuaian konteks', kind: 'tf' },
] as const;

const REASON14 = [
  {
    id: 'r1',
    t: 'Angka pada soal (2,4 dan 0,3) sudah berbentuk desimal, jadi tidak perlu diubah dulu dan langkahnya lebih sedikit.',
  },
  { id: 'r2', t: 'Pecahan lebih teliti karena tidak ada pembulatan.' },
  { id: 'r3', t: 'Strategi ini selesai paling cepat.' },
  { id: 'r4', t: 'Keduanya sama-sama menghasilkan 2 potongan, jadi tidak ada bedanya.' },
  { id: 'r5', t: 'Aku belum yakin, jadi aku memilih saja.' },
] as const;

const Q1 = {
  p: 'Apa yang membuat suatu strategi efektif?',
  o: [
    {
      id: 'a',
      lv: 2,
      t: 'Cocok dengan tujuan dan bentuk angka pada soal, langkahnya jelas, dan hasilnya bisa dicek.',
    },
    { id: 'b', lv: 1, t: 'Strategi yang selesai paling cepat.' },
    { id: 'c', lv: 0, t: 'Strategi yang dipakai teman-temanku.' },
  ],
} as const;

const Q2 = {
  p: 'Kapan kamu perlu mengubah strategimu?',
  o: [
    {
      id: 'a',
      lv: 2,
      t: 'Saat hasil sementara tidak masuk akal atau langkahnya terlalu rumit, lalu aku mencoba cara lain dan membandingkannya.',
    },
    { id: 'b', lv: 1, t: 'Saat gurunya menyuruh mengganti.' },
    { id: 'c', lv: 0, t: 'Tidak pernah, strategi pertama selalu yang terbaik.' },
  ],
} as const;

const KW = [
  'rencana',
  'langkah',
  'periksa',
  'cek',
  'strategi',
  'bandingkan',
  'hasil',
  'tujuan',
  'masuk akal',
  'representasi',
  'evaluasi',
  'pantau',
  'desimal',
  'pecahan',
  'urut',
];

function q3Level(t: string): 0 | 1 | 2 {
  const s = t.toLowerCase();
  const kw = KW.filter((k) => s.includes(k)).length;
  if (s.trim().length >= 40 && kw >= 3) return 2;
  if (s.trim().length >= 15 && kw >= 1) return 1;
  return 0;
}

export function E06M03Mission({
  onComplete,
  onRecordWrong,
  onBackToMap,
  onNextMission,
}: E06M03MissionProps) {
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

  // S11
  const [s11Open, setS11Open] = useState<{ A: boolean; B: boolean }>({ A: false, B: false });
  const [s11Valid, setS11Valid] = useState<string | null>(null);
  const [s11Start, setS11Start] = useState<'A' | 'B' | null>(null);
  const [s11Reason, setS11Reason] = useState<string | null>(null);

  // S12
  const [planTujuan, setPlanTujuan] = useState<string | null>(null);
  const [planKonsep, setPlanKonsep] = useState<string[]>([]);
  const [planRepr, setPlanRepr] = useState<string | null>(null);
  const [planLangkah, setPlanLangkah] = useState<Record<number, string>>({});
  const [planValid, setPlanValid] = useState<string | null>(null);
  const [planStatus, setPlanStatus] = useState<Record<string, 'ok' | 'bad' | 'part'>>({});

  // S13
  const [s13K, setS13K] = useState(0);
  const [s13Phase, setS13Phase] = useState<'calc' | 'mon'>('calc');
  const [s13Vals, setS13Vals] = useState<Array<{ a: string; n: string; d: string }>>([
    { a: '', n: '', d: '' },
    { a: '', n: '', d: '' },
    { a: '', n: '', d: '' },
    { a: '', n: '', d: '' },
  ]);
  const [s13Mon, setS13Mon] = useState<string | null>(null);

  // S14
  const [s14Phase, setS14Phase] = useState<1 | 2>(1);
  const [cmpHasil, setCmpHasil] = useState<{ A: boolean | null; B: boolean | null }>({
    A: null,
    B: null,
  });
  const [cmpLangkah, setCmpLangkah] = useState<{ A: string; B: string }>({ A: '', B: '' });
  const [cmpMudah, setCmpMudah] = useState<{ A: number; B: number }>({ A: 0, B: 0 });
  const [cmpJelas, setCmpJelas] = useState<{ A: number; B: number }>({ A: 0, B: 0 });
  const [cmpKonteks, setCmpKonteks] = useState<{ A: boolean | null; B: boolean | null }>({
    A: null,
    B: null,
  });
  const [cmpStatus, setCmpStatus] = useState<Record<string, 'ok' | 'bad'>>({});
  const [s14Choice, setS14Choice] = useState<string | null>(null);
  const [s14Reason, setS14Reason] = useState<string | null>(null);

  // S15
  const [s15Q1, setS15Q1] = useState('');
  const [s15Q2, setS15Q2] = useState('');
  const [s15Q3, setS15Q3] = useState('');
  const [s15Tries, setS15Tries] = useState(0);
  const [reflLevelLabel, setReflLevelLabel] = useState('-');

  const scene = SCENES[sceneIndex];
  const isLocked = mode === 'next' || finished;
  const activeStrat = STRAT_DATA[s11Start || 'A'];

  const getSceneHint = (level: number): string => {
    if (scene.id === 'E6-S11') {
      if (level < 2) {
        return 'Perhatikan informasi dalam masalah. Konsep apa saja yang mungkin digunakan?';
      }
      return '2,4 dan 0,3 berbentuk desimal, sedangkan ¾ berbentuk pecahan. Keduanya bisa saling diubah, jadi ada dua jalan menuju jawaban yang sama.';
    }
    if (scene.id === 'E6-S12') {
      if (level < 2) {
        return 'Tentukan dulu: apa yang dicari, konsep apa yang relevan, dan urutan langkahnya.';
      }
      return 'Mulai dari pertanyaan akhir (banyak potongan). Untuk mencarinya kamu perlu sisa pita, dan untuk sisa pita kamu perlu panjang hiasan A.';
    }
    if (scene.id === 'E6-S13') {
      if (level < 2) {
        return 'Coba periksa kembali: apakah hasil sementara wajar dengan konteks? (misalnya: lebih kecil dari 2,4 m?)';
      }
      return activeStrat.steps[s13K]?.hint || 'Cek perhitunganmu.';
    }
    if (scene.id === 'E6-S14') {
      if (level < 2) {
        return 'Bandingkan strategi dari beberapa aspek: kesesuaian bentuk angka, jumlah langkah, kemudahan, dan alasan.';
      }
      return s14Phase === 1
        ? 'Lihat kembali daftar langkah di rencanamu: Strategi A punya 3 langkah, Strategi B punya 4 langkah (ada langkah mengubah bentuk di awal).'
        : 'Angka pada soal sudah berbentuk desimal (2,4 dan 0,3). Strategi mana yang tidak perlu mengubah bentuk angka dulu?';
    }
    if (level < 2) {
      return 'Pikirkan kapan kamu merasa mudah memahami masalah: dengan gambar, tabel, rencana, atau pecahan, atau desimal?';
    }
    return 'Ceritakan apa yang kamu lakukan sebelum menghitung (rencana), saat menghitung (memeriksa), dan sesudahnya (membandingkan strategi).';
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
    if (scene.gates.length > 0) {
      setPassed((prev) => {
        const next = new Set(prev);
        scene.gates.forEach((g) => next.add(g));
        return next;
      });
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
          `Bengkel Strategi selesai dengan skor ${score}/100 (Strategi awal: ${s11Start || 'A'} · Refleksi: ${reflLevelLabel}). Siswa merencanakan, mengeksekusi sambil memantau kewajaran hasil, membandingkan Strategi A vs B, dan memilih Strategi A sebagai strategi efektif.`,
          [
            'Menyusun rencana strategi (tujuan, konsep, representasi, langkah, validasi)',
            'Memantau kewajaran hasil sementara di setiap langkah perhitungan',
            'Membandingkan dua strategi secara terukur dan mengusulkan penyederhanaan langkah',
          ],
        );
      }
      return;
    }

    if (scene.id === 'E6-S11') {
      if (!s11Valid || !s11Start || !s11Reason) {
        recordFail(
          'Jawab pertanyaan pertama, pilih strategi awal, dan pilih alasannya, lalu periksa.',
          [],
          [],
          false,
        );
        return;
      }
      if (s11Valid !== 'both') {
        recordFail(
          'Coba lihat lagi kedua strategi. Kedua strategi memakai langkah yang berbeda, tetapi sama-sama bisa sampai pada jawaban yang benar. Ketuk kedua kartu strategi untuk melihat idenya.',
          [s11Valid, s11Start, s11Reason],
        );
        return;
      }
      if (s11Reason === 's4') {
        recordFail(
          'Beri alasan yang nyambung. Strategi mana pun boleh dipilih, asalkan ada alasannya. Pilih alasan yang berhubungan dengan soal atau dengan dirimu.',
          [s11Valid, s11Start, s11Reason],
        );
        return;
      }
      passScene(
        `Dua jalan, satu tujuan! Kamu mulai dengan ${STRAT_DATA[s11Start].name} (${STRAT_DATA[s11Start].sub.toLowerCase()}). Strategi lainnya tetap valid dan akan kamu bandingkan di S14.`,
      );
      return;
    }

    if (scene.id === 'E6-S12') {
      const n = activeStrat.steps.length;
      const lengkap = Array.from({ length: n }, (_, i) => planLangkah[i] || '');
      const miss: string[] = [];
      if (!planTujuan) miss.push('tujuan');
      if (planKonsep.length === 0) miss.push('konsep');
      if (!planRepr) miss.push('representasi');
      if (lengkap.some((x) => !x)) miss.push('langkah');
      if (!planValid) miss.push('validasi');
      if (miss.length > 0) {
        recordFail(
          `Bagian yang masih kosong: ${miss.join(', ')}.`,
          [],
          [],
          false,
        );
        return;
      }
      const s: Record<string, 'ok' | 'bad' | 'part'> = {};
      const msg: Record<string, string> = {};
      s.tujuan = planTujuan === 'g1' ? 'ok' : 'bad';
      msg.tujuan =
        'Tujuan adalah pertanyaan akhir di soal: yang dicari adalah banyak potongan 0,3 m dari sisa pita.';
      const need = ['c1', 'c2', 'c3'];
      const cs = new Set(planKonsep);
      const hasBad = planKonsep.some((c) => !need.includes(c));
      s.konsep = need.every((c) => cs.has(c)) && !hasBad ? 'ok' : hasBad ? 'bad' : 'part';
      msg.konsep = hasBad
        ? 'Ada konsep yang tidak dibutuhkan. Pilih konsep yang benar-benar dipakai: perkalian, pengurangan, dan pembagian.'
        : 'Konsepnya belum lengkap. Ada bagian untuk hiasan A, sisa pita, dan banyak potongan.';
      s.repr = planRepr === activeStrat.rep ? 'ok' : 'bad';
      msg.repr = `Kamu memilih ${activeStrat.name} (${activeStrat.sub.toLowerCase()}), jadi representasi yang cocok adalah ${activeStrat.rep}.`;
      const exp = activeStrat.steps.map((x) => x.id);
      s.langkah = lengkap.every((id, i) => id === exp[i]) ? 'ok' : 'bad';
      msg.langkah =
        'Perhatikan urutannya: hasil satu langkah menjadi bahan langkah berikutnya. Hasil apa yang harus diketahui lebih dulu?';
      s.valid = planValid === 'v3' ? 'bad' : 'ok';
      msg.valid =
        'Rencana yang baik menyertakan cara memeriksa hasil. Pilih salah satu cara memeriksa.';
      setPlanStatus(s);
      const keys = ['tujuan', 'konsep', 'repr', 'langkah', 'valid'] as const;
      const okN = keys.filter((k) => s[k] === 'ok').length;
      if (okN === 5) {
        passScene(
          planValid === 'v1'
            ? 'Rencana lengkap dan logis! Tujuan, konsep, representasi, urutan langkah, dan cara memeriksa hasil sudah saling cocok.'
            : 'Rencanamu sudah lengkap! Cara memeriksa lewat cek balik akan lebih kuat lagi.',
        );
        return;
      }
      const firstBad = keys.find((k) => s[k] !== 'ok')!;
      recordFail(`${okN} dari 5 bagian rencana sudah tepat. ${msg[firstBad]}`, [
        `tujuan:${planTujuan}`,
        `repr:${planRepr}`,
        `valid:${planValid}`,
      ]);
      return;
    }

    if (scene.id === 'E6-S13') {
      const step = activeStrat.steps[s13K];
      const last = s13K === activeStrat.steps.length - 1;
      if (s13Phase === 'calc') {
        const v = s13Vals[s13K];
        const needFields = step.id === 'b1' ? [v.n, v.d] : [v.a];
        if (needFields.some((f) => !f.trim())) {
          recordFail('Ketik hasilnya pada kotak yang menyala, lalu periksa.', [], [], false);
          return;
        }
        const res = step.test(v);
        if (res.fmt) {
          recordFail('Tulis jawaban sebagai bilangan, misalnya 2,5 atau 5/2.', [], [], false);
          return;
        }
        if (!res.ok) {
          recordFail(`Tahap ${s13K + 1} belum tepat. ${res.msg || ''}`, [], [
            { label: step.title, value: step.id === 'b1' ? `${v.n}/${v.d}` : v.a },
          ]);
          return;
        }
        play('correct');
        setS13Phase('mon');
        setS13Mon(null);
        setFeedback({
          message: `Tahap ${s13K + 1} benar! ${step.pass} Sekarang pantau: apakah hasil ini masih masuk akal?`,
          isSuccess: true,
        });
        return;
      }

      if (!s13Mon) {
        recordFail(
          'Pilih salah satu pernyataan tentang hasil sementaramu, lalu periksa.',
          [],
          [],
          false,
        );
        return;
      }
      const opt = step.mon.opts.find((o) => o.id === s13Mon)!;
      if (!opt.ok) {
        recordFail(`Pemantauan belum tepat. ${opt.fb || ''}`, [s13Mon]);
        return;
      }
      if (last) {
        passScene(
          '2 potongan, dan hasilnya terbukti masuk akal! Setiap tahap kamu hitung lalu kamu periksa kewajarannya. Itulah memonitor strategi.',
        );
      } else {
        play('correct');
        setS13K((prev) => prev + 1);
        setS13Phase('calc');
        setS13Mon(null);
        setFeedback({
          message: `Pemantauan tepat! Lanjut ke tahap ${s13K + 2}.`,
          isSuccess: true,
        });
      }
      return;
    }

    if (scene.id === 'E6-S14') {
      if (s14Phase === 1) {
        const miss: string[] = [];
        if (cmpHasil.A === null || cmpHasil.B === null) miss.push('Hasil benar');
        if (!cmpLangkah.A.trim() || !cmpLangkah.B.trim()) miss.push('Jumlah langkah');
        if (!cmpMudah.A || !cmpMudah.B) miss.push('Kemudahan perhitungan');
        if (!cmpJelas.A || !cmpJelas.B) miss.push('Kejelasan alasan');
        if (cmpKonteks.A === null || cmpKonteks.B === null) miss.push('Kesesuaian konteks');
        if (miss.length > 0) {
          recordFail(`Baris yang masih kosong: ${miss.join(', ')}.`, [], [], false);
          return;
        }
        const nA = parseFlexNum(cmpLangkah.A);
        const nB = parseFlexNum(cmpLangkah.B);
        const s: Record<string, 'ok' | 'bad'> = {};
        const m: Record<string, string> = {};
        s.hasil = cmpHasil.A === true && cmpHasil.B === true ? 'ok' : 'bad';
        m.hasil = 'Kedua strategi menghasilkan 2 potongan, sama dengan jawaban yang benar.';
        s.langkah = approxEq(nA, 3) && approxEq(nB, 4) ? 'ok' : 'bad';
        m.langkah =
          'Hitung langkah pada rencanamu: Strategi A punya 3 langkah, Strategi B punya 4 langkah karena ada langkah mengubah bentuk di awal.';
        s.mudah = cmpMudah.A >= cmpMudah.B && cmpMudah.A >= 2 ? 'ok' : 'bad';
        m.mudah =
          'Strategi A memakai angka yang sudah berbentuk desimal, sedangkan B harus mengubah ke pecahan dulu. Mana yang lebih mudah?';
        s.jelas = cmpJelas.A >= 2 && cmpJelas.B >= 2 ? 'ok' : 'bad';
        m.jelas =
          'Kedua strategi punya alasan yang jelas di tiap langkah, jadi keduanya layak mendapat minimal 2 bintang.';
        s.konteks = cmpKonteks.A === true && cmpKonteks.B === true ? 'ok' : 'bad';
        m.konteks =
          'Kedua strategi cocok dengan konteks pita dalam meter, jadi keduanya sesuai.';
        setCmpStatus(s);
        const keys = ROWS14.map((r) => r.id);
        const okN = keys.filter((k) => s[k] === 'ok').length;
        if (okN === 5) {
          play('correct');
          setS14Phase(2);
          setPassed((prev) => new Set(prev).add('compare'));
          setFeedback({
            message:
              'Tabel perbandingan tepat! Sekarang gunakan hasil perbandingan ini untuk memilih strategi yang paling efektif dan beri alasannya.',
            isSuccess: true,
          });
          return;
        }
        const firstBad = keys.find((k) => s[k] !== 'ok')!;
        recordFail(`${okN} dari 5 baris sudah tepat. ${m[firstBad]}`, []);
        return;
      }

      if (!s14Choice || !s14Reason) {
        recordFail(
          'Pilih strategi yang paling efektif dan satu alasan, lalu periksa.',
          [],
          [],
          false,
        );
        return;
      }
      if (s14Reason === 'r5') {
        recordFail(
          'Tidak apa-apa belum yakin. Coba lihat kembali tabelmu: strategi mana yang langkahnya lebih sedikit dan tidak perlu mengubah bentuk angka dulu?',
          [s14Choice, s14Reason],
        );
        return;
      }
      if (s14Choice === 'A' && s14Reason === 'r1') {
        passScene(
          'Pilihan dan alasanmu tepat! Strategi A lebih efektif di sini: angka pada soal sudah desimal, jadi langkahnya lebih sedikit (3 berbanding 4). Ide perbaikan ada di bawah tabel.',
        );
        return;
      }
      if (s14Choice === 'A' && s14Reason === 'r3') {
        recordFail(
          'Pilihan tepat, alasan perlu diperkuat. Cepat saja belum cukup sebagai alasan. Bandingkan juga jumlah langkah dan kesesuaian bentuk angka dengan soal.',
          [s14Choice, s14Reason],
        );
        return;
      }
      if (s14Choice === 'A') {
        recordFail('Pilihan tepat, alasan belum cocok. Pilih alasan yang menjelaskan mengapa A lebih cocok dengan soal ini.', [
          s14Choice,
          s14Reason,
        ]);
        return;
      }
      if (s14Choice === 'B') {
        recordFail(
          'Bisa dipakai, tetapi ada yang lebih efisien. Strategi B juga benar, tetapi memerlukan 4 langkah dan mengubah angka desimal menjadi pecahan dulu. Bandingkan dengan Strategi A.',
          [s14Choice, s14Reason],
        );
        return;
      }
      recordFail(
        'Keduanya benar, tetapi tidak sama efisien. Hasil akhirnya sama, namun A memakai 3 langkah dan B memakai 4 langkah. Strategi mana yang lebih cocok dengan bentuk angka pada soal?',
        [s14Choice, s14Reason],
      );
      return;
    }

    // E6-S15
    if (!s15Q1 || !s15Q2 || s15Q3.trim().length < 10) {
      recordFail(
        'Pilih satu jawaban untuk pertanyaan 1 dan 2, lalu tulis beberapa kata untuk pertanyaan 3.',
        [],
        [],
        false,
      );
      return;
    }
    const l1 = Q1.o.find((o) => o.id === s15Q1)?.lv ?? 0;
    const l2 = Q2.o.find((o) => o.id === s15Q2)?.lv ?? 0;
    const l3 = q3Level(s15Q3);
    const sum = l1 + l2 + l3;
    const level: 0 | 1 | 2 = sum >= 5 ? 2 : sum >= 3 ? 1 : 0;
    if (level === 0 && s15Tries === 0) {
      setS15Tries(1);
      recordFail(
        'Coba tuliskan dengan kata-katamu sendiri: apa yang kamu lakukan sebelum, saat, dan sesudah menghitung? Kamu boleh mengubah jawaban.',
        [s15Q1, s15Q2],
        [{ label: 'Refleksi', value: s15Q3.trim() }],
        false,
      );
      return;
    }
    setReflLevelLabel(['umum', 'singkat', 'lengkap'][level]);
    const pts = { 2: 20, 1: 15, 0: 10 }[level];
    const msgs = [
      'Refleksi tercatat. Terima kasih sudah mencoba merumuskannya. Di misi berikutnya, coba sebut langkah perencanaan, pemantauan, dan perbandingan secara lebih spesifik.',
      'Refleksi yang baik! Kamu sudah menangkap satu aspek penting dari strategi. Lain kali, tambahkan bagaimana memeriksa hasil dan membandingkan cara lain.',
      'Refleksi lengkap dan bermakna! Kamu menjelaskan apa yang membuat strategi efektif dan kapan perlu diganti. Itulah inti berpikir strategis.',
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
    setS11Open({ A: false, B: false });
    setS11Valid(null);
    setS11Start(null);
    setS11Reason(null);
    setPlanTujuan(null);
    setPlanKonsep([]);
    setPlanRepr(null);
    setPlanLangkah({});
    setPlanValid(null);
    setPlanStatus({});
    setS13K(0);
    setS13Phase('calc');
    setS13Vals([
      { a: '', n: '', d: '' },
      { a: '', n: '', d: '' },
      { a: '', n: '', d: '' },
      { a: '', n: '', d: '' },
    ]);
    setS13Mon(null);
    setS14Phase(1);
    setCmpHasil({ A: null, B: null });
    setCmpLangkah({ A: '', B: '' });
    setCmpMudah({ A: 0, B: 0 });
    setCmpJelas({ A: 0, B: 0 });
    setCmpKonteks({ A: null, B: null });
    setCmpStatus({});
    setS14Choice(null);
    setS14Reason(null);
    setS15Q1('');
    setS15Q2('');
    setS15Q3('');
    setS15Tries(0);
    setReflLevelLabel('-');
  };

  const litEmblem = mode === 'next' ? sceneIndex + 1 : sceneIndex;

  const renderStage = () => {
    if (finished) {
      const stars = score >= 85 ? 3 : score >= 65 ? 2 : 1;
      return (
        <div className="flex flex-col items-center gap-2.5 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-4 text-center">
          <EmblemSvg lit={5} size={82} />
          <h3 className="font-display text-lg font-extrabold text-slate-900 sm:text-xl">
            Misi 3 Tuntas: Strategy Forge Emblem Didapat
          </h3>
          <div className="flex items-center gap-1" aria-label={`${stars} dari 3 bintang`}>
            {Array.from({ length: 3 }, (_, idx) => (
              <Star
                key={idx}
                className={`h-5 w-5 ${idx < stars ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}`}
                aria-hidden="true"
              />
            ))}
          </div>
          <p className="max-w-md text-xs leading-snug text-slate-700 sm:text-sm">
            Kamu merencanakan, melaksanakan, memantau, dan membandingkan strategi.
          </p>
          <div className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-1.5 text-xs font-extrabold text-amber-900 shadow-xs sm:text-sm">
            <Sparkles className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <span>
              Skor: {score} / 100 · Awal: {s11Start || 'A'} · Refleksi: {reflLevelLabel}
            </span>
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S11') {
      return (
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-1.5 rounded-xl border border-amber-200 bg-amber-50/75 p-2">
            <p className="text-[11px] font-bold leading-snug text-slate-800 sm:text-xs">
              Pita 2,4 m: <StackedFrac n={3} d={4} size="sm" /> bagian dibuat hiasan A, sisanya dipotong
              menjadi potongan 0,3 m. Berapa potongan yang diperoleh?
            </p>
            <RibbonSvg stage={0} />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1.5">
              <div className="grid grid-cols-2 gap-1.5">
                {(['A', 'B'] as const).map((k) => {
                  const s = STRAT_DATA[k];
                  const isOpen = s11Open[k];
                  return (
                    <button
                      key={k}
                      type="button"
                      disabled={isLocked}
                      aria-expanded={isOpen}
                      onClick={() => {
                        play('click');
                        setS11Open((prev) => ({ ...prev, [k]: !prev[k] }));
                      }}
                      className={`flex flex-col gap-1 rounded-xl border-2 p-2 text-left transition-all ${
                        isOpen
                          ? 'border-amber-500 bg-amber-50/80 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-amber-300'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="flex h-6 w-8 shrink-0 items-center justify-center rounded-md bg-amber-600 font-display text-[11px] font-extrabold text-white">
                          {s.badge}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-extrabold text-slate-900">{s.name}</p>
                          <p className="truncate text-[10px] font-semibold text-slate-600">{s.sub}</p>
                        </div>
                      </div>
                      {isOpen ? (
                        <ul className="list-disc pl-3.5 text-[10px] font-semibold leading-tight text-slate-700">
                          {s.outline.map((line) => (
                            <li key={line}>{line}</li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-[10px] font-bold text-amber-800">Ketuk ide</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <fieldset className="flex flex-col gap-1">
                <legend className="mb-0.5 text-[11px] font-extrabold text-slate-900">
                  Mana yang benar?
                </legend>
                {VALID11.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      play('click');
                      setS11Valid(o.id);
                      setFeedback(null);
                    }}
                    className={`min-h-[28px] rounded-lg border-2 px-2 py-1 text-left text-[10px] font-bold leading-tight transition-all sm:text-[11px] ${
                      s11Valid === o.id
                        ? 'border-amber-500 bg-amber-50 text-amber-950'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                    }`}
                  >
                    {o.t}
                  </button>
                ))}
              </fieldset>
            </div>

            <div className="flex flex-col gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-2">
              <p className="text-[11px] font-extrabold text-slate-900">Strategi awal & alasan</p>
              <div className="grid grid-cols-2 gap-1.5">
                {(['A', 'B'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      play('click');
                      setS11Start(k);
                      setFeedback(null);
                    }}
                    className={`flex min-h-[30px] items-center gap-1.5 rounded-lg border-2 px-2 py-1 text-left text-[11px] font-extrabold transition-all ${
                      s11Start === k
                        ? 'border-amber-600 bg-amber-600 text-white'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-amber-400'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded text-[10px] font-extrabold ${
                        s11Start === k ? 'bg-white text-amber-700' : 'bg-slate-900 text-white'
                      }`}
                    >
                      {k}
                    </span>
                    <span className="truncate">{STRAT_DATA[k].sub}</span>
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-1">
                {REASON11.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      play('click');
                      setS11Reason(o.id);
                      setFeedback(null);
                    }}
                    className={`min-h-[28px] rounded-lg border-2 px-2 py-1 text-left text-[10px] font-bold leading-tight transition-all sm:text-[11px] ${
                      s11Reason === o.id
                        ? 'border-amber-500 bg-amber-50 text-amber-950'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                    }`}
                  >
                    {o.t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S12') {
      const stepOpts = activeStrat.orderIds.map(
        (id) => activeStrat.steps.find((s) => s.id === id)!,
      );
      const badgeFor = (k: string) => {
        const s = planStatus[k];
        if (!s) return null;
        return (
          <span
            className={`inline-flex items-center gap-0.5 text-[10px] font-extrabold ${
              s === 'ok' ? 'text-emerald-700' : s === 'bad' ? 'text-rose-700' : 'text-amber-700'
            }`}
          >
            {s === 'ok' ? (
              <>
                <Check className="h-3 w-3" aria-hidden="true" />
                <span>tepat</span>
              </>
            ) : s === 'bad' ? (
              <>
                <X className="h-3 w-3" aria-hidden="true" />
                <span>tinjau</span>
              </>
            ) : (
              'hampir'
            )}
          </span>
        );
      };

      return (
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1.5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2">
              <div className="mb-1 flex items-center justify-between text-[11px] font-extrabold text-slate-900">
                <span>1. Tujuan</span>
                {badgeFor('tujuan')}
              </div>
              <div className="flex flex-col gap-1">
                {GOALS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      play('click');
                      setPlanTujuan(g.id);
                      setPlanStatus((prev) => {
                        const n = { ...prev };
                        delete n.tujuan;
                        return n;
                      });
                      setFeedback(null);
                    }}
                    className={`min-h-[26px] rounded-lg border-2 px-2 py-0.5 text-left text-[10px] font-bold leading-tight transition-all ${
                      planTujuan === g.id
                        ? 'border-amber-500 bg-amber-50 text-amber-950'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                    }`}
                  >
                    {g.t}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2">
              <div className="mb-1 flex items-center justify-between text-[11px] font-extrabold text-slate-900">
                <span>2. Konsep relevan</span>
                {badgeFor('konsep')}
              </div>
              <div className="flex flex-wrap gap-1">
                {CONCEPTS.map((c) => {
                  const checked = planKonsep.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      disabled={isLocked}
                      aria-pressed={checked}
                      onClick={() => {
                        play('click');
                        setPlanKonsep((prev) =>
                          prev.includes(c.id) ? prev.filter((x) => x !== c.id) : [...prev, c.id],
                        );
                        setPlanStatus((prev) => {
                          const n = { ...prev };
                          delete n.konsep;
                          return n;
                        });
                        setFeedback(null);
                      }}
                      className={`inline-flex min-h-[26px] items-center gap-1 rounded-lg border-2 px-2 py-0.5 text-left text-[10px] font-bold leading-tight transition-all ${
                        checked
                          ? 'border-amber-500 bg-amber-50 text-amber-950'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                      }`}
                    >
                      {checked ? (
                        <SquareCheck className="h-3 w-3 shrink-0 text-amber-600" aria-hidden="true" />
                      ) : (
                        <Square className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                      )}
                      <span>{c.t}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2">
              <div className="mb-1 flex items-center justify-between text-[11px] font-extrabold text-slate-900">
                <span>3. Representasi ({activeStrat.name})</span>
                {badgeFor('repr')}
              </div>
              <div className="grid grid-cols-3 gap-1">
                {REPS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      play('click');
                      setPlanRepr(r.id);
                      setPlanStatus((prev) => {
                        const n = { ...prev };
                        delete n.repr;
                        return n;
                      });
                      setFeedback(null);
                    }}
                    className={`min-h-[28px] rounded-lg border-2 px-1 py-0.5 text-center text-[10px] font-extrabold transition-all ${
                      planRepr === r.id
                        ? 'border-amber-500 bg-amber-50 text-amber-950'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                    }`}
                  >
                    {r.t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2">
              <div className="mb-1 flex items-center justify-between text-[11px] font-extrabold text-slate-900">
                <span>4. Urutan langkah</span>
                {badgeFor('langkah')}
              </div>
              <div className="flex flex-col gap-1">
                {activeStrat.steps.map((_, i) => (
                  <label key={i} className="flex items-center gap-1.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[10px] font-extrabold text-white">
                      {i + 1}
                    </span>
                    <select
                      disabled={isLocked}
                      aria-label={`Langkah ${i + 1}`}
                      value={planLangkah[i] || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPlanLangkah((prev) => ({ ...prev, [i]: val }));
                        setPlanStatus((prev) => {
                          const n = { ...prev };
                          delete n.langkah;
                          return n;
                        });
                        setFeedback(null);
                      }}
                      className="min-h-[28px] w-full rounded-lg border-2 border-slate-200 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-800 focus:border-amber-500 focus:outline-none"
                    >
                      <option value="">-- pilih langkah --</option>
                      {stepOpts.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.plan}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2">
              <div className="mb-1 flex items-center justify-between text-[11px] font-extrabold text-slate-900">
                <span>5. Validasi hasil</span>
                {badgeFor('valid')}
              </div>
              <div className="flex flex-col gap-1">
                {VALIDS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      play('click');
                      setPlanValid(v.id);
                      setPlanStatus((prev) => {
                        const n = { ...prev };
                        delete n.valid;
                        return n;
                      });
                      setFeedback(null);
                    }}
                    className={`min-h-[28px] rounded-lg border-2 px-2 py-0.5 text-left text-[10px] font-bold leading-tight transition-all ${
                      planValid === v.id
                        ? 'border-amber-500 bg-amber-50 text-amber-950'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                    }`}
                  >
                    {v.t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (scene.id === 'E6-S13') {
      let stage = 0;
      for (let i = 0; i < s13K; i++) {
        stage = Math.max(stage, activeStrat.steps[i].rib);
      }
      if (isLocked) stage = 3;
      else if (s13Phase === 'mon') stage = Math.max(stage, activeStrat.steps[s13K].rib);

      const known: string[] = [];
      if (stage >= 1) known.push('Hiasan A = 1,8 m');
      if (stage >= 2) known.push('Sisa = 0,6 m');
      if (stage >= 3) known.push('2 potongan');

      const updateStepVal = (idx: number, field: 'a' | 'n' | 'd', val: string) => {
        setS13Vals((prev) =>
          prev.map((row, rIdx) => (rIdx === idx ? { ...row, [field]: val } : row)),
        );
        setFeedback(null);
      };

      return (
        <div className="flex flex-col gap-2">
          <div className="rounded-xl border border-amber-200 bg-amber-50/75 p-2">
            <RibbonSvg stage={stage} />
            <p className="mt-1 text-[11px] font-semibold text-slate-600">
              {known.length > 0 ? known.join(' · ') : 'Belum ada hasil. Selesaikan tahap 1.'}
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            {activeStrat.steps.map((step, k) => {
              const state = isLocked || k < s13K ? 'done' : k === s13K ? 'now' : 'wait';
              const calcDis = state !== 'now' || s13Phase === 'mon';
              const val = s13Vals[k];

              return (
                <div
                  key={step.id}
                  className={`rounded-xl border-2 px-2.5 py-1.5 transition-all ${
                    state === 'done'
                      ? 'border-emerald-300 bg-emerald-50/75'
                      : state === 'now'
                        ? 'border-amber-400 bg-amber-50/75 shadow-xs'
                        : 'border-slate-200 bg-slate-50/60 opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[10px] font-extrabold text-white">
                        {k + 1}
                      </span>
                      <span className="truncate text-xs font-extrabold text-slate-900">{step.title}</span>
                    </div>

                    {state === 'done' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
                        <Check className="h-3 w-3" aria-hidden="true" />
                        <span>Benar</span>
                      </span>
                    ) : state === 'wait' ? (
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-slate-500">
                        Terkunci
                      </span>
                    ) : (
                      <div className="flex shrink-0 items-center gap-1.5 text-xs font-bold text-slate-800">
                        {step.id === 'a1' && (
                          <>
                            <span>
                              2,4 × <StackedFrac n={3} d={4} size="sm" /> =
                            </span>
                            <input
                              type="text"
                              disabled={calcDis}
                              value={val.a}
                              onChange={(e) => updateStepVal(k, 'a', e.target.value)}
                              placeholder="hasil"
                              className="min-h-[30px] w-16 rounded-lg border-2 border-slate-300 bg-white px-1.5 text-center text-xs font-extrabold focus:border-amber-500 focus:outline-none disabled:bg-slate-100"
                            />
                            <span>m</span>
                          </>
                        )}
                        {step.id === 'a2' && (
                          <>
                            <span>2,4 − 1,8 =</span>
                            <input
                              type="text"
                              disabled={calcDis}
                              value={val.a}
                              onChange={(e) => updateStepVal(k, 'a', e.target.value)}
                              placeholder="hasil"
                              className="min-h-[30px] w-16 rounded-lg border-2 border-slate-300 bg-white px-1.5 text-center text-xs font-extrabold focus:border-amber-500 focus:outline-none disabled:bg-slate-100"
                            />
                            <span>m</span>
                          </>
                        )}
                        {step.id === 'a3' && (
                          <>
                            <span>0,6 ÷ 0,3 =</span>
                            <input
                              type="text"
                              disabled={calcDis}
                              value={val.a}
                              onChange={(e) => updateStepVal(k, 'a', e.target.value)}
                              placeholder="hasil"
                              className="min-h-[30px] w-16 rounded-lg border-2 border-slate-300 bg-white px-1.5 text-center text-xs font-extrabold focus:border-amber-500 focus:outline-none disabled:bg-slate-100"
                            />
                          </>
                        )}
                        {step.id === 'b1' && (
                          <>
                            <span>2,4 =</span>
                            <input
                              type="text"
                              inputMode="numeric"
                              disabled={calcDis}
                              value={val.n}
                              onChange={(e) => updateStepVal(k, 'n', e.target.value)}
                              placeholder="pemb."
                              className="min-h-[30px] w-12 rounded-lg border-2 border-slate-300 bg-white px-1 text-center text-xs font-extrabold focus:border-amber-500 focus:outline-none disabled:bg-slate-100"
                            />
                            <span>/</span>
                            <input
                              type="text"
                              inputMode="numeric"
                              disabled={calcDis}
                              value={val.d}
                              onChange={(e) => updateStepVal(k, 'd', e.target.value)}
                              placeholder="peny."
                              className="min-h-[30px] w-12 rounded-lg border-2 border-slate-300 bg-white px-1 text-center text-xs font-extrabold focus:border-amber-500 focus:outline-none disabled:bg-slate-100"
                            />
                          </>
                        )}
                        {step.id === 'b2' && (
                          <>
                            <span>
                              <StackedFrac n={3} d={4} size="sm" /> × <StackedFrac n={12} d={5} size="sm" /> =
                            </span>
                            <input
                              type="text"
                              disabled={calcDis}
                              value={val.a}
                              onChange={(e) => updateStepVal(k, 'a', e.target.value)}
                              placeholder="hasil"
                              className="min-h-[30px] w-16 rounded-lg border-2 border-slate-300 bg-white px-1.5 text-center text-xs font-extrabold focus:border-amber-500 focus:outline-none disabled:bg-slate-100"
                            />
                            <span>m</span>
                          </>
                        )}
                        {step.id === 'b3' && (
                          <>
                            <span>
                              <StackedFrac n={12} d={5} size="sm" /> − <StackedFrac n={9} d={5} size="sm" /> =
                            </span>
                            <input
                              type="text"
                              disabled={calcDis}
                              value={val.a}
                              onChange={(e) => updateStepVal(k, 'a', e.target.value)}
                              placeholder="hasil"
                              className="min-h-[30px] w-16 rounded-lg border-2 border-slate-300 bg-white px-1.5 text-center text-xs font-extrabold focus:border-amber-500 focus:outline-none disabled:bg-slate-100"
                            />
                            <span>m</span>
                          </>
                        )}
                        {step.id === 'b4' && (
                          <>
                            <span>
                              <StackedFrac n={3} d={5} size="sm" /> ÷ <StackedFrac n={3} d={10} size="sm" /> =
                            </span>
                            <input
                              type="text"
                              disabled={calcDis}
                              value={val.a}
                              onChange={(e) => updateStepVal(k, 'a', e.target.value)}
                              placeholder="hasil"
                              className="min-h-[30px] w-16 rounded-lg border-2 border-slate-300 bg-white px-1.5 text-center text-xs font-extrabold focus:border-amber-500 focus:outline-none disabled:bg-slate-100"
                            />
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {k === s13K && s13Phase === 'mon' && !isLocked && (
                    <div className="mt-1.5 rounded-lg border border-amber-300 bg-white p-2">
                      <p className="text-[11px] font-bold text-slate-900">{step.mon.q}</p>
                      <div className="mt-1 flex flex-col gap-1">
                        {step.mon.opts.map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            onClick={() => {
                              play('click');
                              setS13Mon(o.id);
                              setFeedback(null);
                            }}
                            className={`min-h-[28px] rounded-lg border-2 px-2 py-1 text-left text-[10px] font-bold leading-tight transition-all sm:text-[11px] ${
                              s13Mon === o.id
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

    if (scene.id === 'E6-S14') {
      const dis1 = s14Phase > 1 || isLocked;
      return (
        <div className="flex flex-col gap-2">
          {s14Phase === 1 ? (
            <>
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <table className="w-full table-fixed border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-extrabold text-slate-600 uppercase">
                      <th className="w-2/5 px-2 py-1 text-left">Kriteria</th>
                      <th className="px-2 py-1 text-center">A (Desimal)</th>
                      <th className="px-2 py-1 text-center">B (Pecahan)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ROWS14.map((row) => {
                      const st = cmpStatus[row.id];
                      const rowBg =
                        st === 'ok' ? 'bg-emerald-50/60' : st === 'bad' ? 'bg-rose-50/70' : '';
                      const renderCell = (col: 'A' | 'B') => {
                        if (row.kind === 'tf') {
                          const val = row.id === 'hasil' ? cmpHasil[col] : cmpKonteks[col];
                          return (
                            <div className="flex items-center justify-center gap-1">
                              {[true, false].map((v) => (
                                <button
                                  key={String(v)}
                                  type="button"
                                  disabled={dis1}
                                  aria-label={v ? 'Benar' : 'Salah'}
                                  onClick={() => {
                                    play('click');
                                    if (row.id === 'hasil') {
                                      setCmpHasil((p) => ({ ...p, [col]: v }));
                                    } else {
                                      setCmpKonteks((p) => ({ ...p, [col]: v }));
                                    }
                                    setCmpStatus((p) => {
                                      const n = { ...p };
                                      delete n[row.id];
                                      return n;
                                    });
                                  }}
                                  className={`flex min-h-[28px] min-w-[30px] items-center justify-center rounded-lg border-2 text-xs font-extrabold transition-all ${
                                    val === v
                                      ? 'border-amber-600 bg-amber-500 text-white'
                                      : 'border-slate-200 bg-white text-slate-700'
                                  }`}
                                >
                                  {v ? (
                                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                  ) : (
                                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                                  )}
                                </button>
                              ))}
                            </div>
                          );
                        }
                        if (row.kind === 'num') {
                          return (
                            <div className="flex justify-center">
                              <input
                                type="text"
                                inputMode="numeric"
                                disabled={dis1}
                                value={cmpLangkah[col]}
                                onChange={(e) => {
                                  setCmpLangkah((p) => ({ ...p, [col]: e.target.value }));
                                  setCmpStatus((p) => {
                                    const n = { ...p };
                                    delete n.langkah;
                                    return n;
                                  });
                                }}
                                placeholder="angka"
                                className="min-h-[28px] w-16 rounded-lg border-2 border-slate-300 bg-white text-center text-xs font-extrabold focus:border-amber-500 focus:outline-none disabled:bg-slate-100"
                              />
                            </div>
                          );
                        }
                        const starVal = row.id === 'mudah' ? cmpMudah[col] : cmpJelas[col];
                        return (
                          <div className="flex items-center justify-center gap-0.5">
                            {[1, 2, 3].map((n) => (
                              <button
                                key={n}
                                type="button"
                                disabled={dis1}
                                aria-label={`${n} bintang`}
                                onClick={() => {
                                  play('star');
                                  if (row.id === 'mudah') {
                                    setCmpMudah((p) => ({ ...p, [col]: n }));
                                  } else {
                                    setCmpJelas((p) => ({ ...p, [col]: n }));
                                  }
                                  setCmpStatus((p) => {
                                    const nx = { ...p };
                                    delete nx[row.id];
                                    return nx;
                                  });
                                }}
                                className="flex min-h-[28px] min-w-[26px] items-center justify-center rounded-md"
                              >
                                <Star
                                  className={`h-4 w-4 ${
                                    starVal >= n
                                      ? 'fill-amber-400 text-amber-500'
                                      : 'text-slate-300'
                                  }`}
                                  aria-hidden="true"
                                />
                              </button>
                            ))}
                          </div>
                        );
                      };

                      return (
                        <tr key={row.id} className={`border-b border-slate-100 last:border-b-0 ${rowBg}`}>
                          <td className="px-2 py-1 text-[11px] font-bold text-slate-800">{row.t}</td>
                          <td className="px-1.5 py-1">{renderCell('A')}</td>
                          <td className="px-1.5 py-1">{renderCell('B')}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] font-medium text-slate-500">
                Bintang: 1 = sulit, 3 = mudah/jelas.
              </p>
            </>
          ) : (
            <div className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-700">
                <span>Ringkasan: A = 3 langkah · B = 4 langkah</span>
              </div>
              <p className="text-xs font-extrabold text-slate-900">
                Strategi mana yang paling efektif?
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { k: 'A', label: 'Strategi A (desimal)' },
                  { k: 'B', label: 'Strategi B (pecahan)' },
                  { k: 'S', label: 'Sama efektif' },
                ].map((opt) => (
                  <button
                    key={opt.k}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      play('click');
                      setS14Choice(opt.k);
                      setFeedback(null);
                    }}
                    className={`flex min-h-[34px] items-center justify-center gap-1.5 rounded-lg border-2 px-2 py-1 text-[11px] font-extrabold transition-all ${
                      s14Choice === opt.k
                        ? 'border-amber-600 bg-amber-600 text-white'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-amber-400'
                    }`}
                  >
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {REASON14.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      play('click');
                      setS14Reason(r.id);
                      setFeedback(null);
                    }}
                    className={`min-h-[30px] rounded-lg border-2 px-2 py-1 text-left text-[10px] font-bold leading-tight transition-all sm:text-[11px] ${
                      s14Reason === r.id
                        ? 'border-amber-500 bg-white text-amber-950 ring-2 ring-amber-300'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                    }`}
                  >
                    {r.t}
                  </button>
                ))}
              </div>

              {isLocked && (
                <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold leading-snug text-emerald-950">
                  <strong>Ide perbaikan:</strong> karena ¾ dipakai, sisa langsung ¼ × 2,4 = 0,6, lalu 0,6 ÷ 0,3 = 2 potongan.
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    // E6-S15
    return (
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-center gap-1 rounded-xl border border-amber-200 bg-amber-50/80 px-2.5 py-1 text-[11px] font-extrabold text-amber-950">
          <span>Pilih</span>
          <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>Rencanakan</span>
          <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>Laksanakan</span>
          <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>Pantau</span>
          <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>Bandingkan</span>
          <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>Perbaiki</span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <fieldset className="flex flex-col gap-1">
            <legend className="mb-1 text-[11px] font-extrabold text-slate-900">1. {Q1.p}</legend>
            {Q1.o.map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={isLocked}
                onClick={() => {
                  play('click');
                  setS15Q1(opt.id);
                  setFeedback(null);
                }}
                className={`min-h-[32px] rounded-xl border-2 px-2.5 py-1 text-left text-[11px] font-bold leading-tight transition-all ${
                  s15Q1 === opt.id
                    ? 'border-amber-500 bg-amber-50 text-amber-950'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                }`}
              >
                {opt.t}
              </button>
            ))}
          </fieldset>

          <fieldset className="flex flex-col gap-1">
            <legend className="mb-1 text-[11px] font-extrabold text-slate-900">2. {Q2.p}</legend>
            {Q2.o.map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={isLocked}
                onClick={() => {
                  play('click');
                  setS15Q2(opt.id);
                  setFeedback(null);
                }}
                className={`min-h-[32px] rounded-xl border-2 px-2.5 py-1 text-left text-[11px] font-bold leading-tight transition-all ${
                  s15Q2 === opt.id
                    ? 'border-amber-500 bg-amber-50 text-amber-950'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                }`}
              >
                {opt.t}
              </button>
            ))}
          </fieldset>
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <label htmlFor="e6-m3-q3" className="text-[11px] font-extrabold text-slate-900">
              3. Apa yang kamu pelajari tentang merencanakan, memantau, dan mengevaluasi strategi?
            </label>
            <div className="flex flex-wrap gap-1">
              {[
                'Aku belajar bahwa…',
                'Sebelum menghitung, aku…',
              ].map((starter) => (
                <button
                  key={starter}
                  type="button"
                  disabled={isLocked}
                  onClick={() => {
                    play('click');
                    setS15Q3((prev) => (prev ? `${prev} ${starter}` : starter));
                  }}
                  className="rounded-lg border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-900 hover:bg-sky-100"
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>
          <input
            id="e6-m3-q3"
            type="text"
            disabled={isLocked}
            value={s15Q3}
            onChange={(e) => {
              setS15Q3(e.target.value);
              setFeedback(null);
            }}
            placeholder="Tulis dengan kata-katamu sendiri"
            className="min-h-[36px] w-full rounded-xl border-2 border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none"
          />
        </div>
      </div>
    );
  };

  return (
    <MissionShell
      missionBadge="EPISODE 6 · MISI 3"
      missionTitle="Bengkel Strategi"
      stageLabel={`${scene.tag} · Emblem ${litEmblem}/5`}
      stageTip={scene.stageHint}
      sceneLabel={`ADEGAN ${scene.id}`}
      progressLabel={`${sceneIndex + 1}/${SCENES.length} · Skor ${score}`}
      progressPercent={((sceneIndex + 1) / SCENES.length) * 100}
      kicker={scene.tag}
      title={finished ? 'Misi 3 Selesai' : scene.title}
      description={
        finished
          ? 'Kamu merencanakan, melaksanakan, memantau, dan membandingkan strategi.'
          : scene.ins
      }
      feedback={feedback}
      actionLabel={
        finished
          ? onNextMission
            ? 'Lanjut ke Misi 4'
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
      stageContent={renderStage()}
      panelExtras={
        <div className="flex flex-col gap-2">
          <NpcDialogCard
            speaker={scene.speaker}
            text={mode === 'next' || finished ? scene.sayDone : scene.say}
          />
          {!isLocked && (
            <HintButtonPanel hintText={hintText} onAskHint={handleAskHint} />
          )}
          <DidacticalGatePanel
            title="Integrated Strategy Gate"
            items={GATE_ITEMS}
            passedIds={passed}
          />
        </div>
      }
    />
  );
}
