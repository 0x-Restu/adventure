import { useEffect, useState } from 'react';
import { EpisodeMeta, ScreenId } from '../types/game';
import { getMapworldBgImage } from './EpisodeMapworld';

const BG_IMAGE_PATH =
  '/assets/aistudio/Gemini_Generated_Image_nsck2hnsck2hnsck__1__27dff5a8.webp';
const EPISODE_BG_IMAGE_PATH =
  '/assets/aistudio/Gemini_Generated_Image_yfaep0yfaep0yfae_28d808ac.webp';

export function AdventureBackdrop({
  screen,
  episodeId,
}: {
  screen: ScreenId;
  episodeId?: number;
}) {
  const isTitle = screen === 'TITLE';
  const isEpisodeSelect = screen === 'EPISODE_SELECT';
  const mapworldBg = screen === 'MISSION_MAP' ? getMapworldBgImage(episodeId) : undefined;
  const isMapworld = Boolean(mapworldBg);
  const isStageBlurred = isEpisodeSelect || isMapworld;
  const activeSrc = isEpisodeSelect
    ? EPISODE_BG_IMAGE_PATH
    : mapworldBg ?? BG_IMAGE_PATH;

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden select-none ${
        isEpisodeSelect ? 'bg-slate-950' : isMapworld ? 'bg-sky-950' : 'bg-sky-400'
      }`}
      aria-hidden="true"
    >
      <img
        src={activeSrc}
        alt=""
        referrerPolicy="no-referrer"
        className={`h-full w-full object-cover object-center transition-all duration-300 ${
          isTitle
            ? 'scale-100 brightness-100'
            : isStageBlurred
              ? 'scale-110 blur-xl brightness-75'
              : 'scale-[1.02] brightness-95'
        }`}
      />
      {!isTitle && !isStageBlurred && (
        <div className="absolute inset-0 bg-sky-950/15 backdrop-blur-[2px]" />
      )}
    </div>
  );
}

const transparentLogoCache = new Map<string, string>();

export function TransparentLogoImage({
  src,
  alt,
  className = '',
  stripBorderPad = 8,
  fallback,
}: {
  src: string;
  alt: string;
  className?: string;
  stripBorderPad?: number;
  fallback?: React.ReactNode;
}) {
  const cacheKey = `${src}:${stripBorderPad}`;
  const [processedUrl, setProcessedUrl] = useState<string | null>(
    () => transparentLogoCache.get(cacheKey) ?? null,
  );

  useEffect(() => {
    const cached = transparentLogoCache.get(cacheKey);
    if (cached) {
      setProcessedUrl(cached);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        if (stripBorderPad > 0) {
          for (let y = 0; y < h; y += 1) {
            for (let x = 0; x < w; x += 1) {
              if (
                x < stripBorderPad ||
                y < stripBorderPad ||
                x >= w - stripBorderPad ||
                y >= h - stripBorderPad
              ) {
                const idx = (y * w + x) * 4;
                data[idx] = 255;
                data[idx + 1] = 255;
                data[idx + 2] = 255;
                data[idx + 3] = 255;
              }
            }
          }
        }

        // Edge-connected floodfill of white/near-white background pixels
        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const isNearWhite = (idx: number): boolean => {
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          return r >= 232 && g >= 232 && b >= 232 && max - min <= 22;
        };

        const pushIfBg = (x: number, y: number) => {
          const pos = y * w + x;
          if (visited[pos]) return;
          if (isNearWhite(pos * 4)) {
            visited[pos] = 1;
            queue[tail] = pos;
            tail += 1;
          }
        };

        pushIfBg(0, 0);
        pushIfBg(w - 1, 0);
        pushIfBg(0, h - 1);
        pushIfBg(w - 1, h - 1);

        while (head < tail) {
          const pos = queue[head];
          head += 1;
          data[pos * 4 + 3] = 0;

          const x = pos % w;
          const y = (pos - x) / w;

          if (x > 0) pushIfBg(x - 1, y);
          if (x + 1 < w) pushIfBg(x + 1, y);
          if (y > 0) pushIfBg(x, y - 1);
          if (y + 1 < h) pushIfBg(x, y + 1);
        }

        // Feather 1px anti-aliased fringe adjacent to transparent background
        for (let y = 1; y < h - 1; y += 1) {
          for (let x = 1; x < w - 1; x += 1) {
            const pos = y * w + x;
            if (visited[pos]) continue;
            const idx = pos * 4;
            const touchesBg =
              visited[pos - 1] ||
              visited[pos + 1] ||
              visited[pos - w] ||
              visited[pos + w];
            if (touchesBg) {
              const r = data[idx];
              const g = data[idx + 1];
              const b = data[idx + 2];
              const lum = (r + g + b) / 3;
              if (lum > 195 && Math.max(r, g, b) - Math.min(r, g, b) < 28) {
                data[idx + 3] = Math.round(Math.max(0, (245 - lum) * 3));
              }
            }
          }
        }

        // Find tight bounding box of non-transparent pixels
        let minX = w;
        let minY = h;
        let maxX = 0;
        let maxY = 0;
        for (let y = 0; y < h; y += 1) {
          for (let x = 0; x < w; x += 1) {
            if (data[(y * w + x) * 4 + 3] > 12) {
              if (x < minX) minX = x;
              if (y < minY) minY = y;
              if (x > maxX) maxX = x;
              if (y > maxY) maxY = y;
            }
          }
        }

        if (maxX <= minX || maxY <= minY) return;

        ctx.putImageData(imageData, 0, 0);

        const cropW = maxX - minX + 1;
        const cropH = maxY - minY + 1;
        const cropCanvas = document.createElement('canvas');
        cropCanvas.width = cropW;
        cropCanvas.height = cropH;
        const cropCtx = cropCanvas.getContext('2d');
        if (!cropCtx) return;

        cropCtx.drawImage(canvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
        const resultUrl = cropCanvas.toDataURL('image/png');
        transparentLogoCache.set(cacheKey, resultUrl);
        if (!cancelled) {
          setProcessedUrl(resultUrl);
        }
      } catch {
        // Fallback to raw image if canvas access fails
      }
    };
    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [cacheKey, src, stripBorderPad]);

  if (!processedUrl) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return (
      <div
        className={`flex items-center justify-center ${className}`}
        aria-label={alt}
      >
        <span className="font-display game-title-stroke text-3xl font-extrabold text-amber-300 sm:text-5xl">
          FRACTION ADVENTURE
        </span>
      </div>
    );
  }

  return (
    <img
      src={processedUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      className={`object-contain drop-shadow-[0_10px_18px_rgba(12,35,64,0.28)] ${className}`}
    />
  );
}

export function EpisodeVisual({
  kind,
  className = 'w-16 h-16',
}: {
  kind: EpisodeMeta['illustrationKey'];
  className?: string;
}) {
  switch (kind) {
    case 'multiply':
      return (
        <svg viewBox="0 0 80 64" className={className} aria-hidden="true">
          <rect x="8" y="8" width="64" height="48" rx="6" fill="#FFFFFF" stroke="#475569" strokeWidth="2.5" />
          <rect x="8" y="8" width="32" height="24" fill="#C084FC" />
          <rect x="8" y="32" width="32" height="24" fill="#E9D5FF" />
          <line x1="40" y1="8" x2="40" y2="56" stroke="#475569" strokeWidth="2.5" />
          <line x1="8" y1="32" x2="72" y2="32" stroke="#475569" strokeWidth="2.5" />
        </svg>
      );
    case 'divide':
      return (
        <svg viewBox="0 0 80 64" className={className} aria-hidden="true">
          <circle cx="40" cy="18" r="13" fill="#DDD6FE" stroke="#475569" strokeWidth="2" />
          <path d="M40 5 A13 13 0 0 1 53 18 L40 18 Z" fill="#38BDF8" />
          <circle cx="20" cy="48" r="10" fill="#E0F2FE" stroke="#475569" strokeWidth="2" />
          <path d="M20 38 A10 10 0 0 1 30 48 L20 48 Z" fill="#7C3AED" />
          <circle cx="40" cy="48" r="10" fill="#E0F2FE" stroke="#475569" strokeWidth="2" />
          <path d="M40 38 A10 10 0 0 1 50 48 L40 48 Z" fill="#7C3AED" />
          <circle cx="60" cy="48" r="10" fill="#E0F2FE" stroke="#475569" strokeWidth="2" />
          <path d="M60 38 A10 10 0 0 1 70 48 L60 48 Z" fill="#7C3AED" />
          <path d="M32 29 L22 36 M40 31 L40 36 M48 29 L58 36" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'decimal':
      return (
        <svg viewBox="0 0 88 64" className={className} aria-hidden="true">
          <rect x="4" y="18" width="32" height="26" rx="4" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
          <rect x="4" y="18" width="24" height="26" rx="2" fill="#5EEAD4" />
          <line x1="12" y1="18" x2="12" y2="44" stroke="#475569" strokeWidth="1.5" />
          <line x1="20" y1="18" x2="20" y2="44" stroke="#475569" strokeWidth="1.5" />
          <line x1="28" y1="18" x2="28" y2="44" stroke="#475569" strokeWidth="1.5" />
          <path d="M39 31 L49 31 M42 28 L39 31 L42 34 M46 28 L49 31 L46 34" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="52" y="18" width="32" height="26" rx="5" fill="#F0FDFA" stroke="#0F766E" strokeWidth="2" />
          <text x="68" y="35" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A" fontFamily="monospace">
            0,75
          </text>
        </svg>
      );
    case 'contextual':
      return (
        <svg viewBox="0 0 80 64" className={className} aria-hidden="true">
          <path d="M10 22 L44 22 L48 12 L14 12 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" />
          <rect x="14" y="22" width="28" height="28" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
          <circle cx="23" cy="36" r="4" fill="#F97316" />
          <circle cx="33" cy="36" r="4" fill="#22C55E" />
          <rect x="49" y="14" width="23" height="36" rx="4" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
          <path d="M54 24 L57 27 L62 21 M54 34 L57 37 L62 31" stroke="#16A34A" strokeWidth="2" fill="none" strokeLinecap="round" />
          <line x1="64" y1="24" x2="68" y2="24" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
          <line x1="64" y1="34" x2="68" y2="34" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'reasoning':
      return (
        <svg viewBox="0 0 80 64" className={className} aria-hidden="true">
          <circle cx="40" cy="27" r="15" fill="#FDE047" stroke="#B45309" strokeWidth="2.5" />
          <rect x="33" y="42" width="14" height="9" rx="2" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
          <path d="M36 27 Q40 20 44 27" stroke="#B45309" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M40 6 L40 10 M18 26 L13 26 M62 26 L67 26 M24 12 L20 9 M56 12 L60 9" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'integration':
      return (
        <svg viewBox="0 0 80 64" className={className} aria-hidden="true">
          <rect x="14" y="26" width="24" height="24" rx="4" fill="#A855F7" stroke="#581C87" strokeWidth="2" />
          <rect x="28" y="10" width="24" height="24" rx="4" fill="#FACC15" stroke="#854D0E" strokeWidth="2" />
          <rect x="42" y="26" width="24" height="24" rx="4" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
          <circle cx="38" cy="36" r="5" fill="#FACC15" />
          <circle cx="42" cy="26" r="5" fill="#38BDF8" />
        </svg>
      );
  }
}
