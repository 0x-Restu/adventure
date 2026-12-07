import { Compass, FileDown, Sparkles, Volume2, X } from 'lucide-react';
import { useGameAudio } from '../hooks/useGameAudio';

interface GuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function GuideModal({ open, onClose }: GuideModalProps) {
  const { play } = useGameAudio();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          play('click');
          onClose();
        }
      }}
    >
      <div className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl safe-pb">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-wider text-violet-700 uppercase">
              Panduan Permainan
            </p>
            <h2
              id="guide-modal-title"
              className="font-display mt-1 text-2xl font-extrabold text-slate-900"
            >
              Cara Bermain Fraction Adventure
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              play('click');
              onClose();
            }}
            aria-label="Tutup panduan"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <ol className="mt-5 flex flex-col gap-4">
          <li className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                1. Pilih Episode &amp; Ikuti Peta Misi
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Terdapat 6 episode tematik. Setiap episode memiliki 4 Misi berurutan dan 1 Ruang Refleksi yang terbuka setelah keempat misi tuntas.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                2. Eksplorasi &amp; Ruang Refleksi
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Setiap percobaan jawaban tercatat otomatis agar guru dan peserta dapat meninjau bagian yang masih perlu dipahami bersama.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <FileDown className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                3. Unduh Laporan PDF per Episode
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Gunakan tombol Unduh Hasil di Peta Misi atau Capaian Petualangan untuk menyimpan laporan PDF berisi skor dan riwayat jawaban salah.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                4. Kontrol Audio &amp; Musik Latar
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Musik latar dan efek suara bekerja langsung di perangkat tanpa file eksternal dan dapat dimatikan kapan saja melalui tombol di pojok kanan atas.
              </p>
            </div>
          </li>
        </ol>

        <button
          type="button"
          onClick={() => {
            play('click');
            onClose();
          }}
          className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center rounded-2xl bg-slate-900 px-5 text-sm font-bold text-white transition-all hover:bg-slate-800 active:scale-[0.98]"
        >
          Mengerti
        </button>
      </div>
    </div>
  );
}
