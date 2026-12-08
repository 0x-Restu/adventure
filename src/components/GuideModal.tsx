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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-4"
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
      <div className="w-full max-w-2xl rounded-3xl bg-white p-4 shadow-2xl sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2
            id="guide-modal-title"
            className="font-display text-lg font-extrabold text-slate-900 sm:text-xl"
          >
            Panduan Permainan
          </h2>

          <button
            type="button"
            onClick={() => {
              play('click');
              onClose();
            }}
            aria-label="Tutup panduan"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ol className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <li className="flex items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                1. Pilih Episode &amp; Misi
              </h3>
              <p className="mt-0.5 text-xs leading-snug text-slate-600">
                6 episode berisi 4 misi berurutan dan 1 ruang refleksi.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                2. Riwayat Jawaban
              </h3>
              <p className="mt-0.5 text-xs leading-snug text-slate-600">
                Semua percobaan tersimpan otomatis di perangkat.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <FileDown className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                3. Unduh Laporan PDF
              </h3>
              <p className="mt-0.5 text-xs leading-snug text-slate-600">
                Unduh skor dan catatan per episode di Peta Misi atau Capaian.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                4. Kontrol Audio
              </h3>
              <p className="mt-0.5 text-xs leading-snug text-slate-600">
                Musik dan efek suara bisa diatur dari pojok kanan atas.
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
          className="mt-3.5 inline-flex min-h-[42px] w-full items-center justify-center rounded-2xl bg-slate-900 px-5 text-sm font-bold text-white transition-all hover:bg-slate-800 active:scale-[0.98]"
        >
          Mengerti
        </button>
      </div>
    </div>
  );
}
