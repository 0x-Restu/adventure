import { CheckCircle2 } from 'lucide-react';

export function StackedFrac({
  n,
  d,
  size = 'md',
}: {
  n: number | string;
  d: number | string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeClass =
    size === 'lg'
      ? 'text-2xl sm:text-3xl px-2'
      : size === 'sm'
        ? 'text-sm px-1'
        : 'text-lg sm:text-xl px-1.5';

  return (
    <span
      className={`inline-flex flex-col items-center justify-center font-display font-extrabold leading-none align-middle ${sizeClass}`}
    >
      <span className="pb-0.5">{n}</span>
      <span className="w-full border-t-2 border-current pt-0.5 text-center">{d}</span>
    </span>
  );
}

export function VisualBarModel({
  n,
  d,
  maxWidthClass = 'max-w-[320px]',
  accentClass = 'bg-teal-500 border-teal-600',
}: {
  n: number;
  d: number;
  maxWidthClass?: string;
  accentClass?: string;
}) {
  return (
    <div
      className={`grid w-full gap-1 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs ${maxWidthClass}`}
      style={{ gridTemplateColumns: `repeat(${d}, minmax(0, 1fr))` }}
      role="img"
      aria-label={`Model batang ${n} dari ${d} bagian`}
    >
      {Array.from({ length: d }, (_, idx) => (
        <span
          key={idx}
          className={`h-7 rounded-md border transition-colors ${
            idx < n ? accentClass : 'border-slate-200 bg-slate-100'
          }`}
        />
      ))}
    </div>
  );
}

export function DidacticalGatePanel({
  title,
  items,
  passedIds,
}: {
  title: string;
  items: ReadonlyArray<{ id: string; text: string }>;
  passedIds: Set<string>;
}) {
  return (
    <div className="rounded-2xl border border-teal-200 bg-teal-50/75 p-3.5">
      <p className="text-xs font-extrabold tracking-wide text-teal-900 uppercase">{title}</p>
      <ul className="mt-2 flex flex-col gap-1.5">
        {items.map((item) => {
          const passed = passedIds.has(item.id);
          return (
            <li
              key={item.id}
              className={`flex items-start gap-2 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                passed ? 'bg-emerald-100/90 text-emerald-950' : 'bg-white/80 text-slate-600'
              }`}
            >
              <CheckCircle2
                className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                  passed ? 'text-emerald-600' : 'text-slate-300'
                }`}
                aria-hidden="true"
              />
              <span>{item.text}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function NpcDialogCard({
  avatar,
  speaker,
  text,
}: {
  avatar: string;
  speaker: string;
  text: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50/85 p-3">
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-white text-xl shadow-xs"
        aria-hidden="true"
      >
        {avatar}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-extrabold tracking-wider text-sky-800 uppercase">
          {speaker}
        </p>
        <p className="mt-0.5 text-xs font-medium leading-relaxed text-slate-800 sm:text-sm">
          “{text}”
        </p>
      </div>
    </div>
  );
}
