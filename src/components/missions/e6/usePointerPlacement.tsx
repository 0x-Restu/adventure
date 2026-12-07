import React, { useCallback, useRef, useState } from 'react';

export interface DragGhostState {
  itemId: string;
  label: string;
  x: number;
  y: number;
}

export function usePointerPlacement({
  locked,
  place,
  onPlace,
  onUnplace,
  onSelectChange,
}: {
  locked: boolean;
  place: Record<string, string>;
  onPlace: (slot: string, itemId: string) => void;
  onUnplace: (itemId: string) => void;
  onSelectChange?: () => void;
}) {
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [dragItem, setDragItem] = useState<DragGhostState | null>(null);
  const [hoverSlot, setHoverSlot] = useState<string | null>(null);
  const suppressNextClickRef = useRef(false);

  const findDropTarget = (clientX: number, clientY: number) => {
    const els = document.elementsFromPoint(clientX, clientY);
    for (const el of els) {
      const slotEl = (el as HTMLElement).closest?.('[data-drop-slot]') as HTMLElement | null;
      if (slotEl?.dataset.dropSlot) {
        return { type: 'slot' as const, slot: slotEl.dataset.dropSlot };
      }
      const poolEl = (el as HTMLElement).closest?.('[data-drop-pool]') as HTMLElement | null;
      if (poolEl) {
        return { type: 'pool' as const };
      }
    }
    return null;
  };

  const startItemPointer = useCallback(
    (itemId: string, label: string, e: React.PointerEvent, fromSlot?: string) => {
      if (locked) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      const startX = e.clientX;
      const startY = e.clientY;
      let dragging = false;

      const handleMove = (mv: PointerEvent) => {
        const dx = mv.clientX - startX;
        const dy = mv.clientY - startY;
        if (!dragging && Math.hypot(dx, dy) > 8) {
          dragging = true;
          suppressNextClickRef.current = true;
        }
        if (dragging) {
          setDragItem({ itemId, label, x: mv.clientX, y: mv.clientY });
          const target = findDropTarget(mv.clientX, mv.clientY);
          setHoverSlot(target?.type === 'slot' ? target.slot : null);
        }
      };

      const cleanup = () => {
        window.removeEventListener('pointermove', handleMove);
        window.removeEventListener('pointerup', handleUp);
        window.removeEventListener('pointercancel', handleCancel);
        setDragItem(null);
        setHoverSlot(null);
      };

      const handleUp = (up: PointerEvent) => {
        if (dragging) {
          const target = findDropTarget(up.clientX, up.clientY);
          if (target?.type === 'slot') {
            onPlace(target.slot, itemId);
            setSelectedItem(null);
          } else if (target?.type === 'pool' && fromSlot) {
            onUnplace(itemId);
            setSelectedItem(null);
          }
          window.setTimeout(() => {
            suppressNextClickRef.current = false;
          }, 60);
        }
        cleanup();
      };

      const handleCancel = () => {
        suppressNextClickRef.current = false;
        cleanup();
      };

      window.addEventListener('pointermove', handleMove, { passive: true });
      window.addEventListener('pointerup', handleUp);
      window.addEventListener('pointercancel', handleCancel);
    },
    [locked, onPlace, onUnplace],
  );

  const handleItemTap = useCallback(
    (itemId: string) => {
      if (locked || suppressNextClickRef.current) return;
      onSelectChange?.();
      setSelectedItem((prev) => (prev === itemId ? null : itemId));
    },
    [locked, onSelectChange],
  );

  const handleSlotTap = useCallback(
    (slot: string) => {
      if (locked || suppressNextClickRef.current) return;
      if (selectedItem) {
        onPlace(slot, selectedItem);
        setSelectedItem(null);
      } else if (place[slot]) {
        onUnplace(place[slot]);
      }
    },
    [locked, selectedItem, place, onPlace, onUnplace],
  );

  return {
    selectedItem,
    setSelectedItem,
    dragItem,
    hoverSlot,
    startItemPointer,
    handleItemTap,
    handleSlotTap,
  };
}

export function DragGhost({ dragItem }: { dragItem: DragGhostState | null }) {
  if (!dragItem) return null;
  return (
    <div
      className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-2xl border-2 border-emerald-500 bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-xl"
      style={{ left: dragItem.x, top: dragItem.y }}
    >
      {dragItem.label}
    </div>
  );
}
