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
    <div className="rounded-xl border border-teal-200 bg-teal-50/75 px-2.5 py-1.5">
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-[10px] font-extrabold tracking-wide text-teal-900 uppercase">
          {title}
        </p>
        <span className="tabular-nums shrink-0 text-[10px] font-extrabold text-teal-800">
          {passedIds.size}/{items.length}
        </span>
      </div>
      <ul className="mt-1 grid grid-cols-2 gap-1">
        {items.map((item) => {
          const passed = passedIds.has(item.id);
          return (
            <li
              key={item.id}
              className={`flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[10px] font-semibold leading-tight transition-colors ${
                passed ? 'bg-emerald-100/90 text-emerald-950' : 'bg-white/80 text-slate-600'
              }`}
            >
              <CheckCircle2
                className={`h-3 w-3 shrink-0 ${
                  passed ? 'text-emerald-600' : 'text-slate-300'
                }`}
                aria-hidden="true"
              />
              <span className="truncate">{item.text}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function NpcDialogCard({
  speaker,
  text,
}: {
  avatar?: string;
  speaker: string;
  text: string;
}) {
  return (
    <div className="rounded-xl border border-sky-200 bg-sky-50/85 px-2.5 py-1.5">
      <p className="text-[11px] font-medium leading-snug text-slate-800 sm:text-xs">
        <span className="font-extrabold tracking-wide text-sky-900">{speaker}: </span>
        “{text}”
      </p>
    </div>
  );
}
