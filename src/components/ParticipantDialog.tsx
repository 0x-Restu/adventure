import React, { useEffect, useRef, useState } from 'react';
import { UserCheck, X } from 'lucide-react';
import { useGameAudio } from '../hooks/useGameAudio';
import { ParticipantProfile } from '../types/game';

interface ParticipantDialogProps {
  open: boolean;
  initialProfile: ParticipantProfile | null;
  submitLabel?: string;
  onClose: () => void;
  onSave: (name: string, className: string) => void;
}

export function ParticipantDialog({
  open,
  initialProfile,
  submitLabel = 'Simpan dan mulai',
  onClose,
  onSave,
}: ParticipantDialogProps) {
  const { play } = useGameAudio();
  const [name, setName] = useState('');
  const [className, setClassName] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setName(initialProfile?.name || '');
    setClassName(initialProfile?.className || '');
    setError('');
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [open, initialProfile]);

  if (!open) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      play('wrong');
      setError('Masukkan nama peserta untuk melanjutkan.');
      inputRef.current?.focus();
      return;
    }
    play('snap');
    onSave(trimmed, className.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="participant-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          play('click');
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg rounded-3xl bg-white p-4 shadow-2xl sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2
            id="participant-dialog-title"
            className="font-display text-lg font-extrabold text-slate-900 sm:text-xl"
          >
            Profil Peserta
          </h2>

          <button
            type="button"
            onClick={() => {
              play('click');
              onClose();
            }}
            aria-label="Tutup dialog profil"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-3" noValidate>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="participant-name"
                className="block text-xs font-bold text-slate-800 sm:text-sm"
              >
                Nama peserta
              </label>
              <input
                ref={inputRef}
                id="participant-name"
                name="name"
                type="text"
                autoComplete="name"
                maxLength={80}
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Contoh: Nadia Putri"
                className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3 text-sm text-slate-900 outline-none transition-colors focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="participant-class"
                className="block text-xs font-bold text-slate-800 sm:text-sm"
              >
                Kelas (opsional)
              </label>
              <input
                id="participant-class"
                name="className"
                type="text"
                autoComplete="organization-title"
                maxLength={80}
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                placeholder="Contoh: 5A atau 6B"
                className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3 text-sm text-slate-900 outline-none transition-colors focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20"
              />
            </div>
          </div>

          {error && (
            <p
              role="status"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition-all hover:bg-emerald-700 active:scale-[0.98]"
          >
            <UserCheck className="h-4 w-4" aria-hidden="true" />
            <span>{submitLabel}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
