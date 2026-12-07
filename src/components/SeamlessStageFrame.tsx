import { CSSProperties, ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';

export type StageFitMode = 'contain-wings' | 'cover-landscape';

interface SeamlessEdges {
  src: string;
  left: string;
  right: string;
  top: string;
  bottom: string;
}

const edgeCache = new Map<string, SeamlessEdges>();

function createMirroredStrip(
  img: HTMLImageElement,
  side: 'left' | 'right' | 'top' | 'bottom',
): string {
  const nw = img.naturalWidth;
  const nh = img.naturalHeight;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || nw === 0 || nh === 0) return '';

  if (side === 'left' || side === 'right') {
    const srcW = Math.max(8, Math.round(nw * 0.022));
    const srcX = side === 'left' ? 0 : nw - srcW;
    const outW = 160;
    const outH = Math.min(720, nh);
    canvas.width = outW;
    canvas.height = outH;

    ctx.save();
    ctx.translate(outW, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img, srcX, 0, srcW, nh, 0, 0, outW, outH);
    ctx.restore();
  } else {
    const srcH = Math.max(6, Math.round(nh * 0.018));
    const srcY = side === 'top' ? 0 : nh - srcH;
    const outW = Math.min(960, nw);
    const outH = 160;
    canvas.width = outW;
    canvas.height = outH;

    ctx.save();
    ctx.translate(0, outH);
    ctx.scale(1, -1);
    ctx.drawImage(img, 0, srcY, nw, srcH, 0, 0, outW, outH);
    ctx.restore();
  }

  return canvas.toDataURL('image/jpeg', 0.9);
}

function useSeamlessEdges(src: string, enabled: boolean): SeamlessEdges | null {
  const [edges, setEdges] = useState<SeamlessEdges | null>(() =>
    enabled ? (edgeCache.get(src) ?? null) : null,
  );

  useEffect(() => {
    if (!enabled) return;
    const cached = edgeCache.get(src);
    if (cached) {
      setEdges(cached);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        const result: SeamlessEdges = {
          src,
          left: createMirroredStrip(img, 'left'),
          right: createMirroredStrip(img, 'right'),
          top: createMirroredStrip(img, 'top'),
          bottom: createMirroredStrip(img, 'bottom'),
        };
        edgeCache.set(src, result);
        setEdges(result);
      } catch {
        // Fallback silently to underlying backdrop if canvas fails
      }
    };
    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [src, enabled]);

  return enabled && edges?.src === src ? edges : null;
}

interface SeamlessStageFrameProps {
  bgImage: string;
  stageRatio: number;
  fitMode?: StageFitMode;
  stageChildren: ReactNode;
  hudChildren: ReactNode;
}

export function SeamlessStageFrame({
  bgImage,
  stageRatio,
  fitMode = 'contain-wings',
  stageChildren,
  hudChildren,
}: SeamlessStageFrameProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [vpSize, setVpSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setVpSize((prev) =>
          Math.abs(prev.w - rect.width) < 1 && Math.abs(prev.h - rect.height) < 1
            ? prev
            : { w: rect.width, h: rect.height },
        );
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const vpRatio = vpSize.h > 0 ? vpSize.w / vpSize.h : stageRatio;
  const isLandscape = vpSize.h > 0 ? vpSize.w > vpSize.h : true;
  const useCover = fitMode === 'cover-landscape' && vpSize.h > 0 && vpRatio >= 1.55;

  const hasSideWings = !useCover && vpSize.h > 0 && vpRatio > stageRatio + 0.015;
  const hasVerticalWings = !useCover && vpSize.h > 0 && vpRatio < stageRatio - 0.015;

  const edges = useSeamlessEdges(bgImage, !useCover || hasVerticalWings);

  let stageStyle: CSSProperties;
  if (vpSize.w > 0 && vpSize.h > 0) {
    if (useCover) {
      if (vpRatio <= stageRatio) {
        stageStyle = {
          width: `${Math.round(vpSize.h * stageRatio)}px`,
          height: `${Math.round(vpSize.h)}px`,
        };
      } else {
        stageStyle = {
          width: `${Math.round(vpSize.w)}px`,
          height: `${Math.round(vpSize.w / stageRatio)}px`,
        };
      }
    } else if (hasSideWings) {
      stageStyle = {
        width: `${Math.round(vpSize.h * stageRatio)}px`,
        height: `${Math.round(vpSize.h)}px`,
      };
    } else {
      stageStyle = {
        width: `${Math.round(vpSize.w)}px`,
        height: `${Math.round(vpSize.w / stageRatio)}px`,
      };
    }
  } else {
    stageStyle = {
      width: `min(100vw, calc(100dvh * ${stageRatio}))`,
      height: `min(100dvh, calc(100vw / ${stageRatio}))`,
    };
  }

  const maskImage =
    edges && hasSideWings
      ? 'linear-gradient(to right, transparent 0%, black 1.6%, black 98.4%, transparent 100%)'
      : edges && hasVerticalWings
        ? 'linear-gradient(to bottom, transparent 0%, black 1.6%, black 98.4%, transparent 100%)'
        : undefined;

  return (
    <div
      ref={viewportRef}
      className="relative flex h-full w-full items-center justify-center overflow-hidden select-none"
      style={{ containerType: 'size' }}
    >
      {/* Proportional, non-stretched #game-stage locking artwork + hotspots */}
      <div
        id="game-stage"
        className="shrink-0"
        style={{
          ...stageStyle,
          position: 'relative',
          containerType: 'size',
        }}
      >
        {/* Seamless mirrored edge wings only when viewport has empty outer margins */}
        {edges && hasSideWings && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0"
              style={{
                right: '99.5%',
                width: '26cqw',
                backgroundImage: `url('${edges.left}')`,
                backgroundSize: '100% 100%',
                backgroundRepeat: 'no-repeat',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0"
              style={{
                left: '99.5%',
                width: '26cqw',
                backgroundImage: `url('${edges.right}')`,
                backgroundSize: '100% 100%',
                backgroundRepeat: 'no-repeat',
              }}
            />
          </>
        )}

        {edges && hasVerticalWings && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0"
              style={{
                bottom: '99.5%',
                height: '32cqh',
                backgroundImage: `url('${edges.top}')`,
                backgroundSize: '100% 100%',
                backgroundRepeat: 'no-repeat',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0"
              style={{
                top: '99.5%',
                height: '32cqh',
                backgroundImage: `url('${edges.bottom}')`,
                backgroundSize: '100% 100%',
                backgroundRepeat: 'no-repeat',
              }}
            />
          </>
        )}

        {/* Sharp un-stretched artwork layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `url('${bgImage}')`,
            backgroundSize: '100% 100%',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            maskImage,
            WebkitMaskImage: maskImage,
          }}
        />

        {/* Interactive hotspots / episode grid locked to artwork */}
        {stageChildren}
      </div>

      {/* Corner HUD layer: full viewport in landscape, stage-matched in portrait */}
      <div
        className="pointer-events-none absolute z-20"
        style={{
          ...(isLandscape
            ? { inset: 0 }
            : {
                ...stageStyle,
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
              }),
          containerType: 'size',
        }}
      >
        <div className="pointer-events-none relative h-full w-full [&>*]:pointer-events-auto">
          {hudChildren}
        </div>
      </div>
    </div>
  );
}
