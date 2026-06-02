"use client";

import { useDraggable } from "@dnd-kit/core";
import { useState, useRef } from "react";
import {
  Type, Image as ImageIcon, Square, Minus, Columns2,
  Share2, AlignJustify, Heading1, Heading2, Heading3,
  Quote, List, ListOrdered, CheckSquare,
  MousePointer, LayoutTemplate, Grid2x2, Grid3x3,
  Rows, SeparatorHorizontal, Zap, Star, MessageCircle,
  AlertCircle, BarChart2, Tag, Clock, TrendingUp,
  Table2, Code, Mail, Layers, Film, BadgeIcon,
  ChevronDown, ChevronRight, Search, LayoutGrid,
  Newspaper, BookOpen, AlignCenter, Play, Globe,
  PaintBucket,
} from "lucide-react";
import type { BlockType } from "@/types";

interface PanelItem {
  id: string;
  type: BlockType;
  preset?: string;
  label: string;
  icon: React.ElementType;
  desc: string;
}

interface Category {
  label: string;
  items: PanelItem[];
}

const CATEGORIES: Category[] = [
  {
    label: "Text & Titles",
    items: [
      { id: "paragraph", type: "text", label: "Paragraph", icon: Type, desc: "Body text block" },
      { id: "heading1", type: "heading", preset: "h1", label: "Heading 1", icon: Heading1, desc: "Large title" },
      { id: "heading2", type: "heading", preset: "h2", label: "Heading 2", icon: Heading2, desc: "Section title" },
      { id: "heading3", type: "heading", preset: "h3", label: "Heading 3", icon: Heading3, desc: "Sub-section" },
      { id: "heading4", type: "heading", preset: "h4", label: "Heading 4", icon: Type, desc: "Small heading" },
      { id: "quote", type: "quote", label: "Blockquote", icon: Quote, desc: "Pull quote" },
      { id: "code", type: "text", preset: "code", label: "Code Block", icon: Code, desc: "Monospaced code" },
      { id: "preformatted", type: "text", preset: "pre", label: "Preformatted", icon: AlignJustify, desc: "Pre-formatted text" },
    ],
  },
  {
    label: "List Elements",
    items: [
      { id: "list-bullet", type: "list", preset: "bullet", label: "Bullet List", icon: List, desc: "Unordered list" },
      { id: "list-numbered", type: "list", preset: "numbered", label: "Numbered List", icon: ListOrdered, desc: "Ordered list" },
      { id: "list-check", type: "list", preset: "check", label: "Checklist", icon: CheckSquare, desc: "Check-off items" },
    ],
  },
  {
    label: "Media Components",
    items: [
      { id: "image", type: "image", label: "Image", icon: ImageIcon, desc: "Photo or graphic" },
      { id: "image-caption", type: "image-caption", label: "Image + Caption", icon: Newspaper, desc: "Image with caption" },
      { id: "video", type: "video", label: "Video Thumbnail", icon: Play, desc: "Video + play button" },
      { id: "logo", type: "image", preset: "logo", label: "Logo", icon: Star, desc: "Company logo" },
      { id: "gif", type: "image", preset: "gif", label: "Animated GIF", icon: Film, desc: "Animated image" },
    ],
  },
  {
    label: "Buttons & CTAs",
    items: [
      { id: "button-primary", type: "button", label: "Primary Button", icon: Square, desc: "Main CTA button" },
      { id: "button-outline", type: "button", preset: "outline", label: "Outline Button", icon: MousePointer, desc: "Bordered button" },
      { id: "button-ghost", type: "button", preset: "ghost", label: "Ghost Button", icon: AlignCenter, desc: "Minimal button" },
      { id: "button-group", type: "button-group", label: "Button Group", icon: Grid2x2, desc: "Two side-by-side buttons" },
      { id: "text-link", type: "text", preset: "link", label: "Text Link", icon: Globe, desc: "Inline hyperlink" },
    ],
  },
  {
    label: "Layout & Grids",
    items: [
      { id: "columns2-equal", type: "columns", label: "2 Cols Equal", icon: Columns2, desc: "50/50 columns" },
      { id: "columns2-left", type: "columns", preset: "left-wide", label: "2 Cols 30/70", icon: LayoutTemplate, desc: "Narrow + wide" },
      { id: "columns2-right", type: "columns", preset: "right-wide", label: "2 Cols 70/30", icon: LayoutTemplate, desc: "Wide + narrow" },
      { id: "columns3", type: "columns3", label: "3 Columns", icon: Grid3x3, desc: "Three equal cols" },
      { id: "columns4", type: "columns4", label: "4 Columns", icon: LayoutGrid, desc: "Four equal cols" },
      { id: "section", type: "section", label: "Section", icon: Rows, desc: "Colored wrapper" },
      { id: "section-dark", type: "section", preset: "dark", label: "Dark Section", icon: Layers, desc: "Dark background" },
    ],
  },
  {
    label: "Spacing & Lines",
    items: [
      { id: "spacer-sm", type: "spacer", preset: "sm", label: "Spacer (S)", icon: AlignJustify, desc: "16px gap" },
      { id: "spacer-md", type: "spacer", label: "Spacer (M)", icon: AlignJustify, desc: "32px gap" },
      { id: "spacer-lg", type: "spacer", preset: "lg", label: "Spacer (L)", icon: AlignJustify, desc: "64px gap" },
      { id: "divider-solid", type: "divider", label: "Line (Solid)", icon: Minus, desc: "Solid rule" },
      { id: "divider-dashed", type: "divider", preset: "dashed", label: "Line (Dashed)", icon: SeparatorHorizontal, desc: "Dashed rule" },
      { id: "divider-dotted", type: "divider", preset: "dotted", label: "Line (Dotted)", icon: SeparatorHorizontal, desc: "Dotted rule" },
      { id: "divider-thick", type: "divider", preset: "thick", label: "Thick Line", icon: Minus, desc: "Bold rule" },
    ],
  },
  {
    label: "Interactive Elements",
    items: [
      { id: "hero", type: "hero", label: "Hero Banner", icon: Layers, desc: "Full-width banner" },
      { id: "feature", type: "feature", label: "Feature Box", icon: Zap, desc: "Icon + heading + text" },
      { id: "card", type: "card", label: "Content Card", icon: BookOpen, desc: "Image + text card" },
      { id: "testimonial", type: "testimonial", label: "Testimonial", icon: MessageCircle, desc: "Quote + author" },
      { id: "callout", type: "callout", label: "Callout Box", icon: AlertCircle, desc: "Highlighted note" },
      { id: "stats", type: "stats", label: "Stats Counter", icon: BarChart2, desc: "Numbers + labels" },
      { id: "coupon", type: "coupon", label: "Coupon / Offer", icon: Tag, desc: "Promo code block" },
      { id: "countdown", type: "countdown", label: "Countdown Timer", icon: Clock, desc: "Time remaining" },
      { id: "progress", type: "progress", label: "Progress Bar", icon: TrendingUp, desc: "Completion bar" },
    ],
  },
  {
    label: "Social Networks",
    items: [
      { id: "social-icons", type: "social", label: "Social Icons", icon: Share2, desc: "Follow icons row" },
      { id: "social-share", type: "social", preset: "share", label: "Share Buttons", icon: Globe, desc: "Share this email" },
    ],
  },
  {
    label: "Structure & Core",
    items: [
      { id: "emailheader", type: "emailheader", label: "Email Header", icon: Mail, desc: "Logo + company name" },
      { id: "emailfooter", type: "emailfooter", label: "Email Footer", icon: AlignJustify, desc: "Unsubscribe + address" },
      { id: "table", type: "table", label: "Table", icon: Table2, desc: "Data table" },
      { id: "html-block", type: "html", label: "HTML Block", icon: Code, desc: "Raw HTML injection" },
    ],
  },
  {
    label: "Badges & Decor",
    items: [
      { id: "badge", type: "badge", label: "Badge / Tag", icon: BadgeIcon, desc: "Colored label" },
      { id: "color-block", type: "section", preset: "accent", label: "Color Block", icon: PaintBucket, desc: "Accent strip" },
      { id: "gradient", type: "hero", preset: "gradient", label: "Gradient Section", icon: Layers, desc: "Gradient background" },
    ],
  },
];

const FREE_PLACEMENT_TYPES = new Set(["image", "image-caption", "video"]);

function FreeDraggableItem({ item }: { item: PanelItem }) {
  const [isDragging, setIsDragging] = useState(false);
  const Icon = item.icon;

  return (
    <div
      draggable
      onDragStart={(e) => {
        setIsDragging(true);
        e.dataTransfer.setData("application/free-image", JSON.stringify({ type: item.type, preset: item.preset }));
        e.dataTransfer.effectAllowed = "copy";
      }}
      onDragEnd={() => setIsDragging(false)}
      className={`flex items-center gap-3 px-3 py-2 rounded-xl cursor-grab select-none transition-all ${
        isDragging ? "opacity-30 scale-95" : "hover:bg-foreground/[0.04] active:scale-97"
      }`}
    >
      <div className="w-8.5 h-8.5 bg-apple-blue/10 flex items-center justify-center rounded-xl shrink-0">
        <Icon className="w-4 h-4 text-apple-blue" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold text-foreground leading-tight tracking-tight">{item.label}</p>
        <p className="text-[10px] text-apple-blue font-semibold mt-0.5">✦ Free canvas drag</p>
      </div>
    </div>
  );
}

function DraggableItem({ item }: { item: PanelItem }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `new-${item.id}`,
    data: { type: "new-block", blockType: item.type, preset: item.preset },
  });
  const Icon = item.icon;

  if (FREE_PLACEMENT_TYPES.has(item.type)) {
    return <FreeDraggableItem item={item} />;
  }

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={`flex items-center gap-3 px-3 py-2 rounded-xl cursor-grab select-none transition-all ${
        isDragging ? "opacity-30 scale-95" : "hover:bg-foreground/[0.04] active:scale-97"
      }`}
    >
      <div className="w-8.5 h-8.5 bg-foreground/[0.04] border border-apple-border flex items-center justify-center rounded-xl shrink-0">
        <Icon className="w-4 h-4 text-foreground/75" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold text-foreground leading-tight tracking-tight">{item.label}</p>
        <p className="text-[10px] text-foreground/40 font-medium truncate mt-0.5">{item.desc}</p>
      </div>
    </div>
  );
}

function CategorySection({ category }: { category: Category }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b border-apple-border/50 py-1">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-2 text-[10px] font-bold tracking-wider text-foreground/40 uppercase hover:text-foreground/75 transition-colors cursor-pointer select-none"
      >
        {category.label}
        {open ? <ChevronDown className="w-3.5 h-3.5 text-foreground/30" /> : <ChevronRight className="w-3.5 h-3.5 text-foreground/30" />}
      </button>
      {open && (
        <div className="flex flex-col gap-0.5 px-2 pb-2">
          {category.items.map((item) => (
            <DraggableItem key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

interface ElementPanelProps {
  onAutoSetLogo?: (file: File) => Promise<void>;
}

export function ElementPanel({ onAutoSetLogo }: ElementPanelProps) {
  const [search, setSearch] = useState("");
  const [logoUploading, setLogoUploading] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const triggerLogoUpload = () => {
    logoInputRef.current?.click();
  };

  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onAutoSetLogo) return;
    setLogoUploading(true);
    try {
      await onAutoSetLogo(file);
    } finally {
      setLogoUploading(false);
      e.target.value = "";
    }
  };

  const filtered = search.trim()
    ? CATEGORIES.flatMap((c) =>
        c.items.filter(
          (i) =>
            i.label.toLowerCase().includes(search.toLowerCase()) ||
            i.desc.toLowerCase().includes(search.toLowerCase())
        )
      )
    : null;

  return (
    <aside className="w-60 bg-apple-card border-r border-apple-border flex flex-col overflow-hidden shrink-0 select-none">
      <div className="px-4 py-4 border-b border-apple-border">
        <div className="flex items-center justify-between mb-2.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-foreground/45 ml-0.5">
            Builder Elements
          </p>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-apple-blue/15 text-apple-blue border border-apple-blue/10">
            54+ blocks
          </span>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-foreground/30" />
          <input
            type="text"
            placeholder="Search elements..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8.5 pr-3 py-1.5 bg-apple-input-bg border border-apple-input-border text-[12px] font-medium text-foreground placeholder:text-foreground/30 rounded-xl focus:outline-none focus:bg-background focus:border-apple-blue transition-all"
          />
        </div>
        {onAutoSetLogo && (
          <div className="mt-3.5 border-t border-apple-border/50 pt-3">
            <button
              onClick={triggerLogoUpload}
              disabled={logoUploading}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-emerald-500 hover:bg-emerald-600 active:scale-97 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-emerald-500/10 cursor-pointer disabled:opacity-50 disabled:active:scale-100 animate-fade-in"
            >
              {logoUploading ? (
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Star className="w-3.5 h-3.5 text-white" />
              )}
              {logoUploading ? "Setting Logo…" : "Auto-Set Top Logo"}
            </button>
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleLogoFileChange}
            />
          </div>
        )}
      </div>
      <div className="flex-1 overflow-y-auto no-scrollbar py-1.5">
        {filtered ? (
          <div className="flex flex-col gap-0.5 px-2 py-2">
            {filtered.length === 0 ? (
              <p className="text-xs text-foreground/30 text-center py-8 font-medium">No results matching search</p>
            ) : (
              filtered.map((item) => <DraggableItem key={item.id} item={item} />)
            )}
          </div>
        ) : (
          CATEGORIES.map((cat) => (
            <CategorySection key={cat.label} category={cat} />
          ))
        )}
      </div>
    </aside>
  );
}
