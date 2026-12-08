import React from 'react';
import { Lightbulb } from 'lucide-react';
import { useGameAudio } from '../../../hooks/useGameAudio';

export function approxEq(a: number, b: number): boolean {
  return Math.abs(a - b) < 1e-6;
}

export function parseFlexNum(str: string | undefined | null): number {
  if (str == null) return NaN;
  const s = String(str).trim().replace(/\s+/g, ' ').replace(',', '.');
  if (!s) return NaN;
  const fracMatch = s.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
  if (fracMatch) {
    const d = parseFloat(fracMatch[2]);
    return d ? parseFloat(fracMatch[1]) / d : NaN;
  }
  const mixMatch = s.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixMatch) {
    const d = Number(mixMatch[3]);
    return d ? Number(mixMatch[1]) + Number(mixMatch[2]) / d : NaN;
  }
  if (/^-?\d+(\.\d+)?$/.test(s)) return parseFloat(s);
  return NaN;
}

export function parseFlexPct(str: string | undefined | null): number {
  const s = String(str == null ? '' : str).trim();
  if (s.endsWith('%')) {
    const x = parseFlexNum(s.slice(0, -1));
    return x / 100;
  }
  return parseFlexNum(s);
}

export function MixedFrac({
  w,
  n,
  d,
}: {
  w: number;
  n: number;
  d: number;
}) {
  return (
    <span className="inline-flex items-center gap-0.5 font-display font-extrabold align-middle">
      <span>{w}</span>
      <span className="inline-flex flex-col items-center justify-center text-[0.82em] leading-none px-0.5">
        <span className="pb-0.5">{n}</span>
        <span className="w-full border-t-2 border-current pt-0.5 text-center">{d}</span>
      </span>
    </span>
  );
}

export function HintButtonPanel({
  hintText,
  disabled = false,
  onAskHint,
}: {
  hintText: string | null;
  disabled?: boolean;
  onAskHint: () => void;
}) {
  const { play } = useGameAudio();

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          play('hint');
          onAskHint();
        }}
        className={`inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-extrabold transition-all ${
          disabled
            ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
            : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 active:scale-[0.98]'
        }`}
      >
        <Lightbulb className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
        <span>Petunjuk</span>
      </button>

      {hintText && (
        <div
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50/90 px-2.5 py-1.5 text-[11px] font-semibold leading-snug text-amber-950"
        >
          {hintText}
        </div>
      )}
    </div>
  );
}

export function JugSvg({
  remain,
  used = 0,
  caption,
  label,
}: {
  remain: number;
  used?: number;
  caption: string;
  label?: string;
}) {
  const total = 4.5;
  const top = 36;
  const bot = 132;
  const bh = bot - top;
  const r = Math.max(0, remain);
  const u = Math.max(0, used);
  const rh = (bh * r) / total;
  const uh = (bh * u) / total;
  const clipId = React.useId();
  const gradId = React.useId();

  return (
    <svg
      viewBox="0 0 130 160"
      className="h-24 w-20 shrink-0 text-slate-700 sm:h-28 sm:w-24"
      role="img"
      aria-label={label || 'Kendi jus'}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="24" y={top} width="62" height={bh} rx="14" />
        </clipPath>
        <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffc766" />
          <stop offset="100%" stopColor="#ff8a1f" />
        </linearGradient>
      </defs>
      <rect
        x="34"
        y="24"
        width="42"
        height="14"
        rx="4"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.65"
        strokeWidth="2"
      />
      <path
        d="M86 56 q26 0 26 24 q0 24 -26 24"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.65"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g clipPath={`url(#${clipId})`}>
        <rect x="24" y={top} width="62" height={bh} fill="#f1f5f9" />
        <rect x="24" y={bot - rh} width="62" height={rh} fill={`url(#${gradId})`} />
        {u > 0 && (
          <rect
            x="24"
            y={bot - rh - uh}
            width="62"
            height={uh}
            fill="rgba(255, 178, 62, 0.22)"
            stroke="#f59e0b"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        )}
      </g>
      <rect
        x="24"
        y={top}
        width="62"
        height={bh}
        rx="14"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.8"
        strokeWidth="2.5"
      />
      {[1, 2, 3, 4].map((k) => {
        const y = bot - (bh * k) / total;
        return (
          <g key={k}>
            <line
              x1="24"
              x2="32"
              y1={y}
              y2={y}
              stroke="currentColor"
              strokeOpacity="0.55"
            />
            <text
              x="20"
              y={y + 3}
              textAnchor="end"
              fontSize="8"
              fontWeight="700"
              fill="currentColor"
              fillOpacity="0.7"
            >
              {k}
            </text>
          </g>
        );
      })}
      <text
        x="55"
        y="152"
        textAnchor="middle"
        fontSize="12"
        fontWeight="800"
        fill="currentColor"
      >
        {caption}
      </text>
    </svg>
  );
}

export function BottleSvg({ full }: { full: boolean }) {
  const clipId = React.useId();
  const path =
    'M13 24 L27 24 L27 30 Q35 34 35 44 L35 74 Q35 78 31 78 L9 78 Q5 78 5 74 L5 44 Q5 34 13 30 Z';

  return (
    <svg viewBox="0 0 40 84" className="h-10 w-5 text-slate-600 sm:h-12 sm:w-6" aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <path d={path} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {full && <rect x="5" y="26" width="30" height="52" fill="#fb923c" />}
      </g>
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.8"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <rect
        x="12"
        y="14"
        width="16"
        height="8"
        rx="2"
        fill={full ? '#f59e0b' : 'currentColor'}
        fillOpacity={full ? 1 : 0.35}
      />
    </svg>
  );
}

export function CrystalSvg({ lit, size = 76 }: { lit: number; size?: number }) {
  const shards = [
    '50,4 12,38 50,38',
    '50,4 88,38 50,38',
    '12,38 50,38 30,74',
    '88,38 50,38 70,74',
    '50,38 70,74 50,116 30,74',
  ];
  const cols = ['#38bdf8', '#a78bfa', '#fbbf24', '#34d399', '#f472b6'];

  return (
    <svg
      viewBox="0 0 100 120"
      width={size}
      height={Math.round(size * 1.2)}
      role="img"
      aria-label={`Integration Crystal: ${lit} dari 5 keping menyala`}
    >
      {shards.map((pts, i) => (
        <polygon
          key={pts}
          points={pts}
          fill={i < lit ? cols[i] : 'rgba(139, 92, 246, 0.14)'}
          stroke="#7c3aed"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

export function ConceptMapSvg({ active }: { active: boolean }) {
  const stroke = active ? '#d97706' : '#6366f1';
  const fill = active ? '#fef3c7' : '#eef2ff';
  const nodes = [
    { x: 70, y: 40, t: 'Pecahan', s: '4½ · 2/3' },
    { x: 290, y: 40, t: 'Operasi', s: '× − ÷' },
    { x: 70, y: 170, t: 'Desimal', s: '0,25' },
    { x: 290, y: 170, t: 'Konteks', s: 'banyak botol' },
  ];

  return (
    <svg
      viewBox="0 0 360 210"
      className="max-h-32 w-full max-w-xs text-slate-800 sm:max-h-36"
      role="img"
      aria-label={`Peta konsep: pecahan, desimal, operasi, dan konteks terhubung ke rantai penyelesaian${active ? '' : ' (belum lengkap)'}`}
    >
      <path
        d="M180 105L70 40M180 105L290 40M180 105L70 170M180 105L290 170"
        stroke={stroke}
        strokeWidth="2"
        strokeDasharray={active ? undefined : '5 5'}
      />
      {nodes.map((n) => (
        <g key={n.t}>
          <rect
            x={n.x - 54}
            y={n.y - 22}
            width="108"
            height="44"
            rx="12"
            fill={fill}
            stroke={stroke}
            strokeWidth="2"
          />
          <text x={n.x} y={n.y - 3} textAnchor="middle" fontSize="12" fontWeight="800" fill="currentColor">
            {n.t}
          </text>
          <text
            x={n.x}
            y={n.y + 13}
            textAnchor="middle"
            fontSize="10"
            fontWeight="600"
            fill="currentColor"
            fillOpacity="0.75"
          >
            {n.s}
          </text>
        </g>
      ))}
      <circle cx="180" cy="105" r="38" fill={fill} stroke={stroke} strokeWidth="2.5" />
      <text x="180" y="102" textAnchor="middle" fontSize="12" fontWeight="800" fill="currentColor">
        Sisa jus
      </text>
      <text
        x="180"
        y="117"
        textAnchor="middle"
        fontSize="10"
        fontWeight="600"
        fill="currentColor"
        fillOpacity="0.75"
      >
        jadi botol
      </text>
    </svg>
  );
}

export function AreaGridSvg({
  n,
  label,
  sizeClass = 'h-20 w-20 sm:h-24 sm:w-24',
}: {
  n: number;
  label?: string;
  sizeClass?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(n)));
  return (
    <svg
      viewBox="0 0 100 100"
      className={sizeClass}
      role="img"
      aria-label={`${label || 'Model area'}: ${clamped} dari 100 petak diarsir`}
    >
      {Array.from({ length: 100 }, (_, i) => {
        const col = Math.floor(i / 10);
        const row = i % 10;
        const idx = col * 10 + (9 - row);
        const filled = idx < clamped;
        return (
          <rect
            key={i}
            x={col * 10 + 0.5}
            y={row * 10 + 0.5}
            width="9"
            height="9"
            rx="1"
            fill={filled ? '#10b981' : '#e2e8f0'}
            stroke={filled ? '#059669' : '#cbd5e1'}
            strokeWidth="0.4"
          />
        );
      })}
    </svg>
  );
}

export function NumberLineCompareSvg() {
  const x = (v: number) => 20 + (v - 0.6) * 1900;
  return (
    <svg
      viewBox="0 0 420 142"
      className="max-h-24 w-full text-slate-700"
      role="img"
      aria-label="Garis bilangan diperbesar antara 0,6 dan 0,8. Titik 0,68 berada di kiri titik 0,75 yang sama dengan 3/4."
    >
      <line x1="14" x2="406" y1="70" y2="70" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      {Array.from({ length: 21 }, (_, k) => {
        const v = 0.6 + k * 0.01;
        const major = k % 5 === 0;
        return (
          <g key={k}>
            <line
              x1={x(v)}
              x2={x(v)}
              y1={major ? 58 : 63}
              y2={major ? 82 : 77}
              stroke="currentColor"
              strokeOpacity={major ? 0.85 : 0.4}
              strokeWidth={major ? 2 : 1.5}
            />
            {major && (
              <text
                x={x(v)}
                y="100"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill="currentColor"
              >
                {v.toFixed(2).replace('.', ',')}
              </text>
            )}
          </g>
        );
      })}
      <line x1={x(0.68)} x2={x(0.68)} y1="48" y2="64" stroke="#0d9488" strokeWidth="2" />
      <line x1={x(0.75)} x2={x(0.75)} y1="48" y2="64" stroke="#d97706" strokeWidth="2" />
      <circle cx={x(0.68)} cy="70" r="7" fill="#0d9488" />
      <circle cx={x(0.75)} cy="70" r="7" fill="#d97706" />
      <text x={x(0.68)} y="40" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f766e">
        0,68
      </text>
      <text x={x(0.75)} y="40" textAnchor="middle" fontSize="14" fontWeight="800" fill="#b45309">
        3/4 = 0,75
      </text>
      <path
        d={`M${x(0.68)} 112 v6 H${x(0.75)} v-6`}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.7"
        strokeWidth="2"
      />
      <text
        x={(x(0.68) + x(0.75)) / 2}
        y="136"
        textAnchor="middle"
        fontSize="12"
        fontWeight="700"
        fill="currentColor"
      >
        selisih 0,07
      </text>
    </svg>
  );
}

export function PrismSvg({ lit, size = 84 }: { lit: number; size?: number }) {
  const pb = [
    '50,6 58.4,24.8 41.6,24.8',
    '41.6,24.8 58.4,24.8 66.8,43.6 33.2,43.6',
    '33.2,43.6 66.8,43.6 75.2,62.4 24.8,62.4',
    '24.8,62.4 75.2,62.4 83.6,81.2 16.4,81.2',
    '16.4,81.2 83.6,81.2 92,100 8,100',
  ];
  const pc = ['#fb7185', '#fbbf24', '#34d399', '#2dd4bf', '#a78bfa'];
  const py = [15.4, 34.2, 53, 71.8, 90.6];

  return (
    <svg
      viewBox="0 0 124 108"
      width={size}
      height={Math.round((size * 108) / 124)}
      role="img"
      aria-label={`Coordination Prism: ${lit} dari 5 keping menyala`}
    >
      {Array.from({ length: lit }, (_, i) => {
        const x = 50 + (42 * (py[i] - 6)) / 94;
        return (
          <path
            key={i}
            d={`M${x.toFixed(1)} ${py[i]} L122 ${28 + i * 16}`}
            stroke={pc[i]}
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.9"
          />
        );
      })}
      {pb.map((pts, i) => (
        <polygon
          key={pts}
          points={pts}
          fill={i < lit ? pc[i] : 'rgba(59, 130, 246, 0.14)'}
          stroke="#60a5fa"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

export function RibbonSvg({ stage }: { stage: number }) {
  const x0 = 20;
  const pm = 440 / 2.4;
  const X = (m: number) => x0 + m * pm;
  const y = 34;
  const h = 30;
  const desc = [
    'Pita 2,4 meter, belum dipotong',
    'Hiasan A 1,8 meter, sisanya belum diketahui',
    'Hiasan A 1,8 meter, sisa pita 0,6 meter',
    'Hiasan A 1,8 meter, sisa 0,6 meter dipotong menjadi 2 potongan 0,3 meter',
  ][Math.min(3, Math.max(0, stage))];

  return (
    <svg viewBox="0 0 480 112" className="max-h-20 w-full text-slate-700" role="img" aria-label={desc}>
      {stage === 0 && (
        <>
          <rect x={x0} y={y} width="440" height={h} rx="6" fill="#d97706" />
          <text x={x0 + 220} y={y - 9} textAnchor="middle" fontSize="12" fontWeight="800" fill="currentColor">
            pita 2,4 m
          </text>
        </>
      )}
      {stage === 1 && (
        <>
          <rect x={x0} y={y} width={1.8 * pm} height={h} rx="6" fill="#f59e0b" />
          <rect
            x={X(1.8)}
            y={y}
            width={0.6 * pm}
            height={h}
            rx="6"
            fill="none"
            stroke="#0d9488"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          <text x={X(0.9)} y={y - 9} textAnchor="middle" fontSize="12" fontWeight="800" fill="currentColor">
            hiasan A 1,8 m
          </text>
          <text x={X(2.1)} y={y - 9} textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f766e">
            sisa ?
          </text>
        </>
      )}
      {stage === 2 && (
        <>
          <rect x={x0} y={y} width={1.8 * pm} height={h} rx="6" fill="#f59e0b" />
          <rect x={X(1.8)} y={y} width={0.6 * pm} height={h} rx="6" fill="#14b8a6" />
          <text x={X(0.9)} y={y - 9} textAnchor="middle" fontSize="12" fontWeight="800" fill="currentColor">
            hiasan A 1,8 m
          </text>
          <text x={X(2.1)} y={y - 9} textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f766e">
            sisa 0,6 m
          </text>
        </>
      )}
      {stage >= 3 && (
        <>
          <rect x={x0} y={y} width={1.8 * pm} height={h} rx="6" fill="#f59e0b" />
          <rect x={X(1.8)} y={y} width={0.3 * pm - 3} height={h} rx="5" fill="#14b8a6" />
          <rect x={X(2.1) + 3} y={y} width={0.3 * pm - 3} height={h} rx="5" fill="#14b8a6" />
          <text x={X(0.9)} y={y - 9} textAnchor="middle" fontSize="12" fontWeight="800" fill="currentColor">
            hiasan A 1,8 m
          </text>
          <text x={X(1.95)} y={y - 9} textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f766e">
            0,3
          </text>
          <text x={X(2.25)} y={y - 9} textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f766e">
            0,3
          </text>
        </>
      )}
      <path d={`M${x0} ${y + h + 4}H${x0 + 440}`} stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" />
      {Array.from({ length: 9 }, (_, k) => {
        const v = k * 0.3;
        const x = X(v);
        return (
          <g key={k}>
            <line
              x1={x}
              x2={x}
              y1={y + h + 6}
              y2={y + h + (k % 2 === 0 ? 16 : 12)}
              stroke="currentColor"
              strokeOpacity="0.7"
              strokeWidth="1.5"
            />
            {k % 2 === 0 && (
              <text
                x={x}
                y={y + h + 30}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="currentColor"
              >
                {k === 0 ? '0' : v.toFixed(1).replace('.', ',')}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function EmblemSvg({ lit, size = 84 }: { lit: number; size?: number }) {
  const ec = ['#f97316', '#f59e0b', '#10b981', '#38bdf8', '#a855f7'];
  const P = (ang: number, r: number) =>
    `${(60 + r * Math.cos((ang * Math.PI) / 180)).toFixed(1)},${(60 + r * Math.sin((ang * Math.PI) / 180)).toFixed(1)}`;

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role="img"
      aria-label={`Strategy Forge Emblem: ${lit} dari 5 keping menyala`}
    >
      <circle
        cx="60"
        cy="60"
        r="57"
        fill="none"
        stroke="#f59e0b"
        strokeWidth="3"
        strokeDasharray="7 4"
        strokeOpacity="0.85"
      />
      {Array.from({ length: 5 }, (_, i) => {
        const a = -90 + i * 72;
        return (
          <polygon
            key={i}
            points={`${P(0, 0)} ${P(a - 36, 24)} ${P(a, 52)} ${P(a + 36, 24)}`}
            fill={i < lit ? ec[i] : 'rgba(245, 158, 11, 0.14)'}
            stroke="#f59e0b"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        );
      })}
      <circle cx="60" cy="60" r="9" fill="#451a03" stroke="#f59e0b" strokeWidth="2.5" />
      <circle cx="60" cy="60" r="3.5" fill={lit >= 5 ? '#fbbf24' : '#78350f'} />
    </svg>
  );
}

export function CouncilBarSvg({ stage }: { stage: number }) {
  const x0 = 20;
  const W = 480;
  const Y = 40;
  const H = 34;
  const u = W * 0.4;
  const rest = W * 0.6;
  const pa = (rest * 3) / 6;
  const pb = (rest * 2) / 6;
  const pc = rest / 6;
  const xs = [x0, x0 + u, x0 + u + pa, x0 + u + pa + pb];
  const ws = [u, pa, pb, pc];
  const col = ['#fbbf24', '#2dd4bf', '#60a5fa', '#c084fc'];
  const txt = [
    stage >= 1 ? '3,0 L' : '2/5',
    stage >= 3 ? '2,25 L' : '3',
    stage >= 3 ? '1,5 L' : '2',
    stage >= 3 ? '0,75 L' : '1',
  ];
  const lab = ['acara bersama', 'A', 'B', 'C'];
  const sisa = stage >= 2 ? 'sisa 4,5 L (3 : 2 : 1)' : 'sisa 3/5 bagian (3 : 2 : 1)';
  const desc = [
    'Model batang 7,5 liter: 2/5 dipakai bersama, sisanya dibagi 3 : 2 : 1 untuk wilayah A, B, dan C',
    'Jus dipakai bersama 3,0 liter dari 7,5 liter',
    'Jus dipakai 3,0 liter, sisa 4,5 liter dibagi 3 : 2 : 1',
    'Wilayah A 2,25 liter, B 1,5 liter, C 0,75 liter, acara bersama 3,0 liter',
  ][Math.min(3, Math.max(0, stage))];

  return (
    <svg viewBox="0 0 520 108" className="max-h-20 w-full text-slate-700" role="img" aria-label={desc}>
      <path d={`M${x0} 22H${x0 + W}M${x0} 17V27M${x0 + W} 17V27`} stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.5" />
      <text x={x0 + W / 2} y="14" textAnchor="middle" fontSize="12" fontWeight="800" fill="currentColor">
        total 7,5 L
      </text>
      {xs.map((x, i) => (
        <g key={lab[i]}>
          <rect x={x} y={Y} width={ws[i]} height={H} fill={col[i]} stroke="#0f172a" strokeWidth="2" />
          <text x={x + ws[i] / 2} y={Y + H / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">
            {txt[i]}
          </text>
          <text x={x + ws[i] / 2} y={Y - 6} textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">
            {lab[i]}
          </text>
        </g>
      ))}
      <path
        d={`M${x0 + u} 84H${x0 + W}M${x0 + u} 79V89M${x0 + W} 79V89`}
        stroke="currentColor"
        strokeOpacity="0.7"
        strokeWidth="1.5"
      />
      <text x={(x0 + u + x0 + W) / 2} y="102" textAnchor="middle" fontSize="12" fontWeight="800" fill="currentColor">
        {sisa}
      </text>
    </svg>
  );
}

export function ModelOptionSvg({ kind }: { kind: 'a' | 'b' | 'c' }) {
  const Y = 14;
  const H = 30;
  const X = 10;
  const W = 280;

  if (kind === 'a') {
    const u = W * 0.4;
    const r = W * 0.6;
    const a = (r * 3) / 6;
    const bb = (r * 2) / 6;
    const c = r / 6;
    return (
      <svg viewBox="0 0 300 74" className="max-h-14 w-full text-slate-700" role="img" aria-label="Batang dengan 2/5 dipakai dan sisanya dibagi 3 : 2 : 1">
        <rect x={X} y={Y} width={u} height={H} fill="#fbbf24" stroke="#0f172a" strokeWidth="2" />
        <text x={X + u / 2} y={Y + H / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">2/5</text>
        <rect x={X + u} y={Y} width={a} height={H} fill="#2dd4bf" stroke="#0f172a" strokeWidth="2" />
        <text x={X + u + a / 2} y={Y + H / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">3</text>
        <rect x={X + u + a} y={Y} width={bb} height={H} fill="#60a5fa" stroke="#0f172a" strokeWidth="2" />
        <text x={X + u + a + bb / 2} y={Y + H / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">2</text>
        <rect x={X + u + a + bb} y={Y} width={c} height={H} fill="#c084fc" stroke="#0f172a" strokeWidth="2" />
        <text x={X + u + a + bb + c / 2} y={Y + H / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">1</text>
        <text x={X + u / 2} y="64" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">dipakai</text>
        <text x={X + u + r / 2} y="64" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">sisa dibagi 3 : 2 : 1</text>
      </svg>
    );
  }

  if (kind === 'b') {
    const w = W / 3;
    return (
      <svg viewBox="0 0 300 74" className="max-h-14 w-full text-slate-700" role="img" aria-label="Batang 7,5 liter dibagi tiga sama besar">
        <rect x={X} y={Y} width={w} height={H} fill="#2dd4bf" stroke="#0f172a" strokeWidth="2" />
        <text x={X + w / 2} y={Y + H / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">A</text>
        <rect x={X + w} y={Y} width={w} height={H} fill="#60a5fa" stroke="#0f172a" strokeWidth="2" />
        <text x={X + w * 1.5} y={Y + H / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">B</text>
        <rect x={X + 2 * w} y={Y} width={w} height={H} fill="#c084fc" stroke="#0f172a" strokeWidth="2" />
        <text x={X + w * 2.5} y={Y + H / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">C</text>
        <text x={X + W / 2} y="64" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">7,5 L dibagi tiga sama besar</text>
      </svg>
    );
  }

  const w = W / 5;
  return (
    <svg viewBox="0 0 300 74" className="max-h-14 w-full text-slate-700" role="img" aria-label="Batang dibagi lima, dua bagian dipakai, sisanya tidak dibagi lagi">
      {Array.from({ length: 5 }, (_, i) => (
        <rect
          key={i}
          x={X + i * w}
          y={Y}
          width={w}
          height={H}
          fill={i < 2 ? '#fbbf24' : '#e0f2fe'}
          stroke={i < 2 ? '#0f172a' : '#38bdf8'}
          strokeWidth="2"
        />
      ))}
      <text x={X + w} y="64" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">2/5 dipakai</text>
      <text x={X + W * 0.7} y="64" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">sisa 3/5</text>
    </svg>
  );
}

export function CrownSvg({ lit, size = 84 }: { lit: number; size?: number }) {
  const jc = ['#f97316', '#f59e0b', '#10b981', '#38bdf8', '#a855f7'];
  const tips: Array<[number, number]> = [
    [14, 30],
    [37, 52],
    [60, 18],
    [83, 52],
    [106, 30],
  ];
  const xs = [24, 42, 60, 78, 96];

  return (
    <svg
      viewBox="0 0 120 100"
      width={size}
      height={Math.round(size * 0.83)}
      role="img"
      aria-label={`Integrated Thinking Crown: ${lit} dari 5 permata menyala`}
    >
      <path
        d="M10 86 L14 30 L37 52 L60 18 L83 52 L106 30 L110 86Z"
        fill={lit >= 5 ? 'rgba(251, 191, 36, 0.55)' : 'rgba(251, 191, 36, 0.14)'}
        stroke="#d97706"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <rect
        x="10"
        y="80"
        width="100"
        height="10"
        rx="3"
        fill={lit >= 5 ? '#f59e0b' : 'rgba(251, 191, 36, 0.25)'}
        stroke="#d97706"
        strokeWidth="2"
      />
      {tips.map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r="5"
          fill={lit >= 5 ? '#fbbf24' : '#fef3c7'}
          stroke="#d97706"
          strokeWidth="2"
        />
      ))}
      {xs.map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy="72"
          r="7.5"
          fill={i < lit ? jc[i] : 'rgba(251, 191, 36, 0.16)'}
          stroke="#d97706"
          strokeWidth="2"
        />
      ))}
    </svg>
  );
}

export function BridgeSvg() {
  const boxes = [
    { x: 10, t: 'Situasi nyata', s: 'jus 7,5 L, tiga wilayah', c: '#0d9488' },
    { x: 205, t: 'Model matematika', s: 'batang, rasio, operasi', c: '#d97706' },
    { x: 400, t: 'Penyelesaian', s: 'hitung dan periksa', c: '#0284c7' },
  ];
  const arrows = [
    { x: 160, t: 'diwakili' },
    { x: 355, t: 'dihitung' },
  ];

  return (
    <svg
      viewBox="0 0 560 124"
      className="max-h-24 w-full text-slate-800"
      role="img"
      aria-label="Situasi nyata diwakili oleh model matematika, model dihitung menjadi penyelesaian, lalu penyelesaian ditafsirkan kembali ke situasi nyata"
    >
      {boxes.map((b) => (
        <g key={b.t}>
          <rect x={b.x} y="14" width="150" height="62" rx="12" fill="#ffffff" stroke={b.c} strokeWidth="2.5" />
          <text x={b.x + 75} y="40" textAnchor="middle" fontSize="14" fontWeight="800" fill="currentColor">
            {b.t}
          </text>
          <text x={b.x + 75} y="60" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor" fillOpacity="0.72">
            {b.s}
          </text>
        </g>
      ))}
      {arrows.map((a) => (
        <g key={a.t}>
          <path d={`M${a.x} 45H${a.x + 34}`} stroke="#d97706" strokeWidth="2.5" />
          <polygon points={`${a.x + 34},39 ${a.x + 46},45 ${a.x + 34},51`} fill="#d97706" />
          <text x={a.x + 22} y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor" fillOpacity="0.78">
            {a.t}
          </text>
        </g>
      ))}
      <path d="M475 78 V100 H85 V80" fill="none" stroke="#7c3aed" strokeWidth="2.2" strokeDasharray="6 5" />
      <polygon points="79,82 91,82 85,74" fill="#7c3aed" />
      <text x="280" y="116" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor" fillOpacity="0.85">
        ditafsirkan kembali ke situasi nyata
      </text>
    </svg>
  );
}
