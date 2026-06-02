"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { EmailBlock } from "@/types";
import { BlockRenderer } from "./BlockRenderer";
import { GripVertical, Trash2, Copy } from "lucide-react";

interface SortableBlockProps {
  block: EmailBlock;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

export function SortableBlock({
  block,
  isSelected,
  onSelect,
  onDelete,
  onDuplicate,
}: SortableBlockProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={(e) => { e.stopPropagation(); onSelect(); }}
      className={`relative group outline-none transition-all duration-200 ${
        isSelected
          ? "ring-2 ring-apple-orange ring-offset-0 rounded-lg"
          : "hover:ring-2 hover:ring-apple-orange/30 rounded-lg"
      }`}
    >
      {/* Toolbar */}
      {isSelected && (
        <div className="absolute -top-11 right-2 z-20 flex items-center gap-1.5 bg-apple-card border border-apple-border shadow-md rounded-full px-2.5 py-1 text-foreground animate-fade-in select-none">
          <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide bg-apple-orange/15 text-apple-orange rounded-full border border-apple-orange/10 shrink-0">
            {block.type}
          </span>
          <div className="w-px h-4 bg-apple-border shrink-0" />
          <button
            onClick={(e) => { e.stopPropagation(); onDuplicate(); }}
            className="p-1.5 hover:bg-foreground/[0.04] rounded-full text-foreground/70 hover:text-foreground transition-colors cursor-pointer active:scale-90"
            title="Duplicate Block"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="p-1.5 hover:bg-red-500/10 rounded-full text-red-500 transition-colors cursor-pointer active:scale-90"
            title="Delete Block"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          {/* Drag handle */}
          <button
            {...attributes}
            {...listeners}
            className="p-1.5 hover:bg-foreground/[0.04] rounded-full text-foreground/50 hover:text-foreground transition-colors cursor-grab active:cursor-grabbing shrink-0"
            title="Drag to Reorder"
          >
            <GripVertical className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Block Content */}
      <div className="rounded-lg overflow-hidden">
        <BlockRenderer block={block} />
      </div>
    </div>
  );
}
