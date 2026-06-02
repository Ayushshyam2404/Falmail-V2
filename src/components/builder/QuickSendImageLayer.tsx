"use client";

import { useRef, useState, useCallback } from "react";
import { Trash2, Lock, Unlock, Copy } from "lucide-react";

// ── Types ────────────────────────────────────────────────────────────────────

export interface FreeImg {
  id: string;
  src: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  opacity?: number;
}

interface QuickSendImageLayerProps {
  images: FreeImg[];
  canvasWidth: number;
  canvasHeight: number;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdate: (id: string, updates: Partial<FreeImg>) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
}

// ── Snap helpers ─────────────────────────────────────────────────────────────

interface SnapLine {
  type: "vertical" | "horizontal";
  position: number;
  label?: string;
}

const SNAP_THRESHOLD = 8; // px
const MIN_SIZE = 40;

function getSnapLines(
  images: FreeImg[],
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
    lines.push({ type: "vertical", position: img.x });
    lines.push({ type: "vertical", position: img.x + img.w / 2 });
    lines.push({ type: "vertical", position: img.x + img.w });
    lines.push({ type: "horizontal", position: img.y });
    lines.push({ type: "horizontal", position: img.y + img.h / 2 });
    lines.push({ type: "horizontal", position: img.y + img.h });
  }

  return lines;
}

function snapValue(
  value: number,
  lines: SnapLine[],
  type: "vertical" | "horizontal"
): { value: number; snapped: SnapLine | null } {
  const relevant = lines.filter((l) => l.type === type);
  for (const line of relevant) {
    if (Math.abs(value - line.position) <= SNAP_THRESHOLD) {
      return { value: line.position, snapped: line };
    }
  }
  return { value, snapped: null };
}

// ── Resize handle types ───────────────────────────────────────────────────────

type ResizeHandle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

const HANDLES: ResizeHandle[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];

const HANDLE_CURSORS: Record<ResizeHandle, string> = {
  nw: "nw-resize", n: "n-resize", ne: "ne-resize",
  e: "e-resize", se: "se-resize", s: "s-resize",
  sw: "sw-resize", w: "w-resize",
};

const HANDLE_POSITIONS: Record<ResizeHandle, React.CSSProperties> = {
  nw: { top: -5, left: -5 },
  n:  { top: -5, left: "calc(50% - 5px)" },
  ne: { top: -5, right: -5 },
  e:  { top: "calc(50% - 5px)", right: -5 },
  se: { bottom: -5, right: -5 },
  s:  { bottom: -5, left: "calc(50% - 5px)" },
  sw: { bottom: -5, left: -5 },
  w:  { top: "calc(50% - 5px)", left: -5 },
};

// ── Component ─────────────────────────────────────────────────────────────────

export function QuickSendImageLayer({
  images,
  canvasWidth,
  canvasHeight,
  selectedId,
  onSelect,
  onUpdate,
  onDelete,
  onDuplicate,
}: QuickSendImageLayerProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const [activeSnapLines, setActiveSnapLines] = useState<SnapLine[]>([]);
  const [aspectLocked, setAspectLocked] = useState(true);

  // ── Drag to move ────────────────────────────────────────────────────────────
  const startDrag = useCallback(
    (e: React.MouseEvent, img: FreeImg) => {
      e.preventDefault();
      e.stopPropagation();
      onSelect(img.id);

      const startX = e.clientX;
      const startY = e.clientY;
      const origX = img.x;
      const origY = img.y;
      const w = img.w;
      const h = img.h;

      const snapLines = getSnapLines(images, img.id, canvasWidth, canvasHeight);

      function onMove(me: MouseEvent) {
        const dx = me.clientX - startX;
        const dy = me.clientY - startY;

        let newX = origX + dx;
        let newY = origY + dy;

        // Try snapping left edge, center, right edge
        const snapLeft    = snapValue(newX,         snapLines, "vertical");
        const snapCenterX = snapValue(newX + w / 2, snapLines, "vertical");
        const snapRight   = snapValue(newX + w,     snapLines, "vertical");

        // Try snapping top, middle, bottom
        const snapTop     = snapValue(newY,         snapLines, "horizontal");
        const snapCenterY = snapValue(newY + h / 2, snapLines, "horizontal");
        const snapBottom  = snapValue(newY + h,     snapLines, "horizontal");

        const activeLines: SnapLine[] = [];

        const xSnaps = [
          snapLeft.snapped    ? { line: snapLeft.snapped,    offset: 0     } : null,
          snapCenterX.snapped ? { line: snapCenterX.snapped, offset: w / 2 } : null,
          snapRight.snapped   ? { line: snapRight.snapped,   offset: w     } : null,
        ].filter(Boolean) as { line: SnapLine; offset: number }[];

        if (xSnaps.length > 0) {
          newX = xSnaps[0].line.position - xSnaps[0].offset;
          activeLines.push(xSnaps[0].line);
        }

        const ySnaps = [
          snapTop.snapped     ? { line: snapTop.snapped,     offset: 0     } : null,
          snapCenterY.snapped ? { line: snapCenterY.snapped, offset: h / 2 } : null,
          snapBottom.snapped  ? { line: snapBottom.snapped,  offset: h     } : null,
        ].filter(Boolean) as { line: SnapLine; offset: number }[];

        if (ySnaps.length > 0) {
          newY = ySnaps[0].line.position - ySnaps[0].offset;
          activeLines.push(ySnaps[0].line);
        }

        setActiveSnapLines(activeLines);
        onUpdate(img.id, { x: Math.round(newX), y: Math.round(newY) });
      }

      function onUp() {
        setActiveSnapLines([]);
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      }

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [images, canvasWidth, canvasHeight, onSelect, onUpdate]
  );

  // ── Resize ──────────────────────────────────────────────────────────────────
  const startResize = useCallback(
    (e: React.MouseEvent, img: FreeImg, handle: ResizeHandle) => {
      e.preventDefault();
      e.stopPropagation();

      const startX  = e.clientX;
      const startY  = e.clientY;
      const origX   = img.x;
      const origY   = img.y;
      const origW   = img.w;
      const origH   = img.h;
      const origAspect = origW / origH;

      function onMove(me: MouseEvent) {
        const dx = me.clientX - startX;
        const dy = me.clientY - startY;

        let newX = origX;
        let newY = origY;
        let newW = origW;
        let newH = origH;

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

        // Aspect-ratio lock on corner handles
        if (
          aspectLocked &&
          (handle === "nw" || handle === "ne" || handle === "se" || handle === "sw")
        ) {
          if (Math.abs(dx) > Math.abs(dy)) {
            newH = Math.round(newW / origAspect);
            if (handle.includes("n")) newY = origY + (origH - newH);
          } else {
            newW = Math.round(newH * origAspect);
            if (handle.includes("w")) newX = origX + (origW - newW);
          }
        }

        onUpdate(img.id, {
          x: Math.round(newX),
          y: Math.round(newY),
          w: Math.round(newW),
          h: Math.round(newH),
        });
      }

      function onUp() {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      }

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [aspectLocked, onUpdate]
  );

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div
      ref={layerRef}
      className="absolute inset-0 pointer-events-none"
      style={{ width: canvasWidth, height: canvasHeight, overflow: "visible" }}
    >
      {/* ── Snap guide lines ─────────────────────────────────────────── */}
      {activeSnapLines.map((line, i) => (
        <div
          key={i}
          className="absolute pointer-events-none"
          style={
            line.type === "vertical"
              ? {
                  left: line.position,
                  top: -9999,
                  bottom: -9999,
                  width: 1,
                  background: "rgba(99,102,241,0.95)",
                  boxShadow: "0 0 6px rgba(99,102,241,0.7), 0 0 2px rgba(99,102,241,1)",
                  zIndex: 9999,
                }
              : {
                  top: line.position,
                  left: -9999,
                  right: -9999,
                  height: 1,
                  background: "rgba(99,102,241,0.95)",
                  boxShadow: "0 0 6px rgba(99,102,241,0.7), 0 0 2px rgba(99,102,241,1)",
                  zIndex: 9999,
                }
          }
        />
      ))}

      {/* ── Free images ──────────────────────────────────────────────── */}
      {images.map((img) => {
        const isSelected = img.id === selectedId;
        const opacity = img.opacity ?? 1;

        return (
          <div
            key={img.id}
            className="absolute pointer-events-auto"
            style={{
              left: img.x,
              top: img.y,
              width: img.w,
              height: img.h,
              opacity,
              cursor: "move",
              zIndex: isSelected ? 40 : 30,
              // Selection ring
              outline: isSelected
                ? "2px solid rgba(99,102,241,1)"
                : "1px dashed rgba(156,163,175,0.5)",
              outlineOffset: isSelected ? 1 : 0,
              // Smooth transitions for non-drag states
              transition: "outline 0.1s",
            }}
            onMouseDown={(e) => startDrag(e, img)}
            onClick={(e) => { e.stopPropagation(); onSelect(img.id); }}
          >
            {/* The image */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={img.src}
              alt={img.name}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
                userSelect: "none",
                pointerEvents: "none",
                borderRadius: 2,
              }}
              draggable={false}
            />

            {/* ── Selected image UI ───────────────────────────────────── */}
            {isSelected && (
              <>
                {/* Floating toolbar above */}
                <div
                  className="absolute flex items-center gap-0 rounded-t overflow-hidden shadow-xl"
                  style={{
                    bottom: "calc(100% + 8px)",
                    left: 0,
                    whiteSpace: "nowrap",
                    background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
                    boxShadow: "0 4px 20px rgba(99,102,241,0.5)",
                  }}
                  onMouseDown={(e) => e.stopPropagation()}
                >
                  {/* Label */}
                  <span className="px-2.5 py-1.5 text-white text-[10px] font-bold uppercase tracking-widest select-none">
                    Image
                  </span>

                  {/* Divider */}
                  <div className="w-px self-stretch bg-indigo-400/50" />

                  {/* Aspect lock */}
                  <button
                    className="px-2.5 py-1.5 hover:bg-white/10 text-white transition-colors"
                    title={aspectLocked ? "Unlock aspect ratio" : "Lock aspect ratio"}
                    onClick={(e) => { e.stopPropagation(); setAspectLocked((v) => !v); }}
                  >
                    {aspectLocked
                      ? <Lock className="w-3.5 h-3.5" />
                      : <Unlock className="w-3.5 h-3.5" />}
                  </button>

                  {/* Duplicate */}
                  <button
                    className="px-2.5 py-1.5 hover:bg-white/10 text-white transition-colors"
                    title="Duplicate"
                    onClick={(e) => { e.stopPropagation(); onDuplicate(img.id); }}
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  {/* Delete */}
                  <button
                    className="px-2.5 py-1.5 hover:bg-red-500 text-white transition-colors"
                    title="Delete image"
                    onClick={(e) => { e.stopPropagation(); onDelete(img.id); }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Dimension badge — bottom-right corner */}
                <div
                  className="absolute pointer-events-none rounded text-[9px] font-mono"
                  style={{
                    bottom: 4,
                    right: 4,
                    background: "rgba(0,0,0,0.65)",
                    color: "#e2e8f0",
                    padding: "1px 5px",
                    backdropFilter: "blur(4px)",
                    letterSpacing: "0.02em",
                  }}
                >
                  {img.w} × {img.h}
                </div>

                {/* 8 resize handles */}
                {HANDLES.map((handle) => (
                  <div
                    key={handle}
                    className="absolute pointer-events-auto z-50 hover:scale-125 transition-transform"
                    style={{
                      ...HANDLE_POSITIONS[handle],
                      width: 10,
                      height: 10,
                      background: "white",
                      border: "2px solid rgb(99,102,241)",
                      borderRadius: 2,
                      cursor: HANDLE_CURSORS[handle],
                      boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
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
