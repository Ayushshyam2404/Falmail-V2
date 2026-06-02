"use client";

import { useDroppable } from "@dnd-kit/core";
import { useRef, useState, useEffect, useCallback } from "react";
import { SortableBlock } from "./SortableBlock";
import { FreeImageLayer } from "./FreeImageLayer";
import type { EmailBlock } from "@/types";
import { LayoutTemplate } from "lucide-react";

interface CanvasProps {
  blocks: EmailBlock[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onUpdateBlock: (id: string, updates: Partial<EmailBlock>) => void;
  device: "desktop" | "mobile";
  /** Called when a new free-image block is dropped via dnd at (x, y) */
  onFreeImageDrop?: (x: number, y: number, type: string, preset?: string) => void;
}

export function Canvas({
  blocks,
  selectedId,
  onSelect,
  onDelete,
  onDuplicate,
  onUpdateBlock,
  device,
  onFreeImageDrop,
}: CanvasProps) {
  const { setNodeRef, isOver } = useDroppable({ id: "canvas-drop-zone" });
  const contentRef = useRef<HTMLDivElement>(null);
  const [canvasHeight, setCanvasHeight] = useState(600);

  const canvasWidth = device === "mobile" ? 375 : 600;

  // Track sortable blocks (non-free-image)
  const sortableBlocks = blocks.filter((b) => b.type !== "free-image");
  const freeImages = blocks.filter((b) => b.type === "free-image");

  // Measure canvas height so snap lines span full height
  useEffect(() => {
    if (!contentRef.current) return;
    const ro = new ResizeObserver(() => {
      setCanvasHeight(contentRef.current?.scrollHeight ?? 600);
    });
    ro.observe(contentRef.current);
    return () => ro.disconnect();
  }, []);

  // Handle native drag-over for free image drop
  const handleDragOver = useCallback((e: React.DragEvent) => {
    if (e.dataTransfer.types.includes("application/free-image")) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      if (!e.dataTransfer.types.includes("application/free-image")) return;
      e.preventDefault();
      const rect = contentRef.current?.getBoundingClientRect();
      if (!rect || !onFreeImageDrop) return;
      const dataStr = e.dataTransfer.getData("application/free-image");
      if (!dataStr) return;
      const { type, preset } = JSON.parse(dataStr);
      const x = Math.max(0, e.clientX - rect.left - 100); // center on cursor
      const y = Math.max(0, e.clientY - rect.top - 75);
      onFreeImageDrop(x, y, type, preset);
    },
    [onFreeImageDrop]
  );

  return (
    <main
      className="flex-1 bg-foreground/[0.02] dark:bg-zinc-950/40 overflow-y-auto flex justify-center py-8 px-4 relative no-scrollbar"
      onClick={(e) => {
        if (e.target === e.currentTarget) onSelect(null);
      }}
    >
      {/* Subtle ambient light behind canvas */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[var(--apple-glow)] rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Wrapper that positions sortable content + free-image overlay together */}
      <div
        style={{ width: canvasWidth, position: "relative" }}
        className={`bg-white min-h-[550px] border-2 transition-all duration-300 rounded-2xl shadow-lg shadow-black/[0.04] dark:shadow-black/20 ${
          isOver
            ? "border-apple-blue ring-4 ring-apple-blue/15"
            : "border-apple-border"
        }`}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {/* Sortable blocks layer */}
        <div ref={(node) => { setNodeRef(node); (contentRef as React.MutableRefObject<HTMLDivElement | null>).current = node; }}>
          {sortableBlocks.length === 0 && freeImages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-80 text-foreground/45 border border-dashed border-apple-border-strong/50 rounded-xl m-6 select-none bg-foreground/[0.005]">
              <div className="w-11 h-11 bg-foreground/[0.04] border border-apple-border rounded-xl flex items-center justify-center mb-3">
                <LayoutTemplate className="w-5 h-5 text-apple-blue animate-pulse" />
              </div>
              <p className="font-semibold text-[13px] tracking-tight">Email Canvas Workspace</p>
              <p className="text-[11px] mt-0.5 text-foreground/35 font-medium">Drag-and-drop elements from the sidebar here</p>
            </div>
          ) : (
            sortableBlocks.map((block) => (
              <SortableBlock
                key={block.id}
                block={block}
                isSelected={block.id === selectedId}
                onSelect={() => onSelect(block.id)}
                onDelete={() => onDelete(block.id)}
                onDuplicate={() => onDuplicate(block.id)}
              />
            ))
          )}
        </div>

        {/* Free-image overlay layer */}
        {freeImages.length > 0 && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ height: Math.max(canvasHeight, 550) }}
          >
            <FreeImageLayer
              images={freeImages}
              canvasWidth={canvasWidth}
              canvasHeight={Math.max(canvasHeight, 550)}
              selectedId={selectedId}
              onSelect={onSelect}
              onUpdate={onUpdateBlock}
              onDelete={onDelete}
              onDuplicate={onDuplicate}
            />
          </div>
        )}
      </div>
    </main>
  );
}
