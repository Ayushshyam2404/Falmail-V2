"use client";

import { useRef, useState, useCallback } from "react";
import type { EmailBlock } from "@/types";
import { Trash2, Lock, Unlock, Copy } from "lucide-react";

interface FreeImageLayerProps {
  images: EmailBlock[];
  canvasWidth: number;
  canvasHeight: number;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdate: (id: string, updates: Partial<EmailBlock>) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
}

interface SnapLine {
  type: "vertical" | "horizontal";
  position: number;
  label?: string;
}

const SNAP_THRESHOLD = 8; // px — snap when within this distance
const MIN_SIZE = 40;

/** Compute snap lines from all other elements + canvas edges/center */
function getSnapLines(
  images: EmailBlock[],
  activeId: string,
  canvasWidth: number,
  canvasHeight: number
): SnapLine[] {
  const lines: SnapLine[] = [];

  // Canvas edges & center
  lines.push({ type: "vertical", position: 0, label: "left" });
  lines.push({ type: "vertical", position: canvasWidth / 2, label: "center" });
  lines.push({ type: "vertical", position: canvasWidth, label: "right" });
  lines.push({ type: "horizontal", position: 0, label: "top" });
  lines.push({ type: "horizontal", position: canvasHeight / 2, label: "middle" });
  lines.push({ type: "horizontal", position: canvasHeight, label: "bottom" });

  // Other images' edges & centers
  for (const img of images) {
    if (img.id === activeId) continue;
    const x = img.freeX ?? 0;
    const y = img.freeY ?? 0;
    const w = img.freeWidth ?? 200;
    const h = img.freeHeight ?? 150;
    lines.push({ type: "vertical", position: x });
    lines.push({ type: "vertical", position: x + w / 2 });
    lines.push({ type: "vertical", position: x + w });
    lines.push({ type: "horizontal", position: y });
    lines.push({ type: "horizontal", position: y + h / 2 });
    lines.push({ type: "horizontal", position: y + h });
  }

  return lines;
}

function snapValue(value: number, lines: SnapLine[], type: "vertical" | "horizontal"): { value: number; snapped: SnapLine | null } {
  const relevant = lines.filter((l) => l.type === type);
  for (const line of relevant) {
    if (Math.abs(value - line.position) <= SNAP_THRESHOLD) {
      return { value: line.position, snapped: line };
    }
  }
  return { value, snapped: null };
}

type ResizeHandle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

export function FreeImageLayer({
  images,
  canvasWidth,
  canvasHeight,
  selectedId,
  onSelect,
  onUpdate,
  onDelete,
  onDuplicate,
}: FreeImageLayerProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const [activeSnapLines, setActiveSnapLines] = useState<SnapLine[]>([]);
  const [aspectLocked, setAspectLocked] = useState(true);

  // --- DRAG TO MOVE ---
  const startDrag = useCallback(
    (e: React.MouseEvent, img: EmailBlock) => {
      e.preventDefault();
      e.stopPropagation();
      onSelect(img.id);

      const startX = e.clientX;
      const startY = e.clientY;
      const origX = img.freeX ?? 0;
      const origY = img.freeY ?? 0;
      const w = img.freeWidth ?? 200;
      const h = img.freeHeight ?? 150;

      const snapLines = getSnapLines(images, img.id, canvasWidth, canvasHeight);

      const onMove = (me: MouseEvent) => {
        const dx = me.clientX - startX;
        const dy = me.clientY - startY;

        let newX = origX + dx;
        let newY = origY + dy;

        // Snap left edge, center, right edge
        const snapLeft = snapValue(newX, snapLines, "vertical");
        const snapCenterX = snapValue(newX + w / 2, snapLines, "vertical");
        const snapRight = snapValue(newX + w, snapLines, "vertical");

        const snapTop = snapValue(newY, snapLines, "horizontal");
        const snapCenterY = snapValue(newY + h / 2, snapLines, "horizontal");
        const snapBottom = snapValue(newY + h, snapLines, "horizontal");

        const activeLines: SnapLine[] = [];

        // Choose whichever snap is closest
        const xSnaps = [
          snapLeft.snapped ? { line: snapLeft.snapped, offset: 0 } : null,
          snapCenterX.snapped ? { line: snapCenterX.snapped, offset: w / 2 } : null,
          snapRight.snapped ? { line: snapRight.snapped, offset: w } : null,
        ].filter(Boolean) as { line: SnapLine; offset: number }[];

        if (xSnaps.length > 0) {
          const best = xSnaps[0];
          newX = best.line.position - best.offset;
          activeLines.push(best.line);
        }

        const ySnaps = [
          snapTop.snapped ? { line: snapTop.snapped, offset: 0 } : null,
          snapCenterY.snapped ? { line: snapCenterY.snapped, offset: h / 2 } : null,
          snapBottom.snapped ? { line: snapBottom.snapped, offset: h } : null,
        ].filter(Boolean) as { line: SnapLine; offset: number }[];

        if (ySnaps.length > 0) {
          const best = ySnaps[0];
          newY = best.line.position - best.offset;
          activeLines.push(best.line);
        }

        setActiveSnapLines(activeLines);
        onUpdate(img.id, { freeX: Math.round(newX), freeY: Math.round(newY) });
      };

      const onUp = () => {
        setActiveSnapLines([]);
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [images, canvasWidth, canvasHeight, onSelect, onUpdate]
  );

  // --- RESIZE ---
  const startResize = useCallback(
    (e: React.MouseEvent, img: EmailBlock, handle: ResizeHandle) => {
      e.preventDefault();
      e.stopPropagation();

      const startX = e.clientX;
      const startY = e.clientY;
      const origX = img.freeX ?? 0;
      const origY = img.freeY ?? 0;
      const origW = img.freeWidth ?? 200;
      const origH = img.freeHeight ?? 150;
      const origAspect = origW / origH;

      const onMove = (me: MouseEvent) => {
        const dx = me.clientX - startX;
        const dy = me.clientY - startY;

        let newX = origX;
        let newY = origY;
        let newW = origW;
        let newH = origH;

        // Compute raw new dimensions
        if (handle.includes("e")) newW = Math.max(MIN_SIZE, origW + dx);
        if (handle.includes("s")) newH = Math.max(MIN_SIZE, origH + dy);
        if (handle.includes("w")) {
          newW = Math.max(MIN_SIZE, origW - dx);
          newX = origX + (origW - newW);
        }
        if (handle.includes("n")) {
          newH = Math.max(MIN_SIZE, origH - dy);
          newY = origY + (origH - newH);
        }

        // Aspect ratio lock (if enabled + corner handle)
        if (aspectLocked && (handle === "nw" || handle === "ne" || handle === "se" || handle === "sw")) {
          if (Math.abs(dx) > Math.abs(dy)) {
            newH = Math.round(newW / origAspect);
            if (handle.includes("n")) newY = origY + (origH - newH);
          } else {
            newW = Math.round(newH * origAspect);
            if (handle.includes("w")) newX = origX + (origW - newW);
          }
        }

        onUpdate(img.id, {
          freeX: Math.round(newX),
          freeY: Math.round(newY),
          freeWidth: Math.round(newW),
          freeHeight: Math.round(newH),
        });
      };

      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [aspectLocked, onUpdate]
  );

  const handles: ResizeHandle[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];

  const handleCursors: Record<ResizeHandle, string> = {
    nw: "nw-resize", n: "n-resize", ne: "ne-resize",
    e: "e-resize", se: "se-resize", s: "s-resize",
    sw: "sw-resize", w: "w-resize",
  };

  const handlePositions: Record<ResizeHandle, React.CSSProperties> = {
    nw: { top: -5, left: -5 },
    n: { top: -5, left: "calc(50% - 5px)" },
    ne: { top: -5, right: -5 },
    e: { top: "calc(50% - 5px)", right: -5 },
    se: { bottom: -5, right: -5 },
    s: { bottom: -5, left: "calc(50% - 5px)" },
    sw: { bottom: -5, left: -5 },
    w: { top: "calc(50% - 5px)", left: -5 },
  };

  return (
    <div
      ref={layerRef}
      className="absolute inset-0 pointer-events-none"
      style={{ width: canvasWidth, height: canvasHeight }}
    >
      {/* Snap lines */}
      {activeSnapLines.map((line, i) => (
        <div
          key={i}
          className="absolute pointer-events-none z-50"
          style={
            line.type === "vertical"
              ? {
                  left: line.position,
                  top: 0,
                  bottom: 0,
                  width: 1,
                  background: "rgba(99, 102, 241, 0.9)",
                  boxShadow: "0 0 4px rgba(99,102,241,0.6)",
                }
              : {
                  top: line.position,
                  left: 0,
                  right: 0,
                  height: 1,
                  background: "rgba(99, 102, 241, 0.9)",
                  boxShadow: "0 0 4px rgba(99,102,241,0.6)",
                }
          }
        />
      ))}

      {/* Free images */}
      {images.map((img) => {
        const x = img.freeX ?? 0;
        const y = img.freeY ?? 0;
        const w = img.freeWidth ?? 200;
        const h = img.freeHeight ?? 150;
        const rotation = img.freeRotation ?? 0;
        const opacity = img.freeOpacity ?? 1;
        const isSelected = img.id === selectedId;

        return (
          <div
            key={img.id}
            className="absolute pointer-events-auto"
            style={{
              left: x,
              top: y,
              width: w,
              height: h,
              transform: `rotate(${rotation}deg)`,
              opacity,
              cursor: "move",
              zIndex: isSelected ? 40 : 30,
              outline: isSelected
                ? "2px solid rgba(99,102,241,1)"
                : "1px dashed rgba(156,163,175,0.6)",
              outlineOffset: isSelected ? 1 : 0,
            }}
            onMouseDown={(e) => startDrag(e, img)}
            onClick={(e) => { e.stopPropagation(); onSelect(img.id); }}
          >
            {/* The image */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={img.src || "https://placehold.co/200x150/f4f4f4/999?text=Image"}
              alt={img.alt || "Free image"}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", userSelect: "none", pointerEvents: "none" }}
              draggable={false}
            />

            {/* Selection UI */}
            {isSelected && (
              <>
                {/* Toolbar */}
                <div
                  className="absolute flex items-center gap-0 bg-indigo-600 shadow-lg rounded-t"
                  style={{ bottom: "calc(100% + 6px)", left: 0, whiteSpace: "nowrap" }}
                  onMouseDown={(e) => e.stopPropagation()}
                >
                  <span className="px-2 py-1 text-white text-[10px] font-bold uppercase tracking-wider">
                    Free Image
                  </span>
                  <div className="w-px bg-indigo-400 self-stretch" />
                  <button
                    className="px-2 py-1.5 hover:bg-indigo-700 text-white transition-colors"
                    title={aspectLocked ? "Unlock aspect ratio" : "Lock aspect ratio"}
                    onClick={(e) => { e.stopPropagation(); setAspectLocked((v) => !v); }}
                  >
                    {aspectLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    className="px-2 py-1.5 hover:bg-indigo-700 text-white transition-colors"
                    title="Duplicate"
                    onClick={(e) => { e.stopPropagation(); onDuplicate(img.id); }}
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    className="px-2 py-1.5 hover:bg-red-600 text-white transition-colors rounded-tr"
                    title="Delete"
                    onClick={(e) => { e.stopPropagation(); onDelete(img.id); }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Dimension badge */}
                <div
                  className="absolute bg-black/70 text-white text-[9px] font-mono px-1.5 py-0.5 rounded pointer-events-none"
                  style={{ bottom: 4, right: 4 }}
                >
                  {w} × {h}
                </div>

                {/* Resize handles */}
                {handles.map((handle) => (
                  <div
                    key={handle}
                    className="absolute w-[10px] h-[10px] bg-white border-2 border-indigo-600 rounded-sm pointer-events-auto z-50 hover:bg-indigo-100"
                    style={{
                      ...handlePositions[handle],
                      cursor: handleCursors[handle],
                    }}
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      startResize(e, img, handle);
                    }}
                  />
                ))}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
