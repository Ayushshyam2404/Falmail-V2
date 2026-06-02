"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  closestCorners,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { v4 as uuidv4 } from "uuid";
import { toast } from "sonner";
import { ElementPanel } from "@/components/builder/ElementPanel";
import { Canvas } from "@/components/builder/Canvas";
import { PropertiesPanel } from "@/components/builder/PropertiesPanel";
import { PreviewModal } from "@/components/builder/PreviewModal";
import { HtmlEditor } from "@/components/builder/HtmlEditor";
import type { EmailBlock, Template } from "@/types";
import { renderBlocksToHtml } from "@/lib/email/renderer";
import { Button } from "@/components/ui/Button";
import { ArrowLeft, Eye, Code2, Save, Smartphone, Monitor } from "lucide-react";
import Link from "next/link";

type EditorMode = "visual" | "html";

export default function BuilderPage({
  params,
}: {
  params: Promise<{ templateId: string }>;
}) {
  const { templateId } = use(params);
  // router kept for future navigation needs
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _router = useRouter();
  const [template, setTemplate] = useState<Template | null>(null);
  const [blocks, setBlocks] = useState<EmailBlock[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mode, setEditorMode] = useState<EditorMode>("visual");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [saving, setSaving] = useState(false);
  const [rawHtml, setRawHtml] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } })
  );

  useEffect(() => {
    fetch(`/api/templates/${templateId}`)
      .then((r) => r.json())
      .then((t: Template) => {
        setTemplate(t);
        setBlocks(t.blocks ?? []);
        setRawHtml(t.html || renderBlocksToHtml(t.blocks ?? [], t.subject));
      });
  }, [templateId]);

  const selectedBlock = blocks.find((b) => b.id === selectedId) ?? null;

  function updateBlock(id: string, updates: Partial<EmailBlock>) {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updates } : b))
    );
  }

  function deleteBlock(id: string) {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
    setSelectedId(null);
  }

  function duplicateBlock(id: string) {
    const idx = blocks.findIndex((b) => b.id === id);
    if (idx === -1) return;
    const copy = { ...blocks[idx], id: uuidv4() };
    const next = [...blocks];
    next.splice(idx + 1, 0, copy);
    setBlocks(next);
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeIdStr = String(active.id);
    const overIdStr = String(over.id);

    // Dropped from element panel (new block)
    if (active.data.current?.type === "new-block") {
      const blockType = active.data.current.blockType;
      const preset = active.data.current?.preset as string | undefined;
      const newBlock = createDefaultBlock(blockType, preset);
      const overIndex = blocks.findIndex((b) => b.id === overIdStr);
      const next = [...blocks];
      if (overIndex >= 0) {
        next.splice(overIndex + 1, 0, newBlock);
      } else {
        next.push(newBlock);
      }
      setBlocks(next);
      setSelectedId(newBlock.id);
      return;
    }

    // Reorder existing blocks
    if (activeIdStr !== overIdStr) {
      const oldIndex = blocks.findIndex((b) => b.id === activeIdStr);
      const newIndex = blocks.findIndex((b) => b.id === overIdStr);
      if (oldIndex >= 0 && newIndex >= 0) {
        setBlocks(arrayMove(blocks, oldIndex, newIndex));
      }
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function handleDragOver(_event: DragOverEvent) {
    // handled in dragEnd
  }

  function handleFreeImageDrop(x: number, y: number, type: string, preset?: string) {
    const newBlock = createDefaultBlock(type, preset);
    newBlock.type = "free-image";
    newBlock.freeX = x;
    newBlock.freeY = y;
    newBlock.freeWidth = preset === "logo" ? 120 : 200;
    newBlock.freeHeight = preset === "logo" ? 120 : 150;
    if (preset === "logo") {
      newBlock.src = "https://placehold.co/120x120/f4f4f4/999?text=Logo";
      newBlock.alt = "Company Logo";
    }
    setBlocks((prev) => [...prev, newBlock]);
    setSelectedId(newBlock.id);
  }

  async function handleAutoSetLogo(file: File) {
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/assets", { method: "POST", body: fd });
      if (!res.ok) throw new Error("Upload failed");
      const asset = await res.json();

      // Create a centered image block for the logo
      const newBlock = createDefaultBlock("image");
      newBlock.src = asset.url;
      newBlock.alt = "Company Logo";
      newBlock.width = 120;
      newBlock.styles = {
        paddingTop: 16,
        paddingRight: 0,
        paddingBottom: 16,
        paddingLeft: 0,
        textAlign: "center",
        background: "#ffffff",
      };

      // Prepend it to the blocks list so it goes to the very top!
      setBlocks((prev) => [newBlock, ...prev]);
      setSelectedId(newBlock.id);
      toast.success("Logo uploaded and centered at the top!");
    } catch {
      toast.error("Logo upload failed");
    }
  }

  async function handleSave() {
    if (!template) return;
    setSaving(true);
    const html = mode === "html" ? rawHtml : renderBlocksToHtml(blocks, template.subject);
    const res = await fetch(`/api/templates/${templateId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blocks, html }),
    });
    setSaving(false);
    if (res.ok) toast.success("Template saved!");
    else toast.error("Failed to save");
  }

  function handleHtmlChange(html: string) {
    setRawHtml(html);
  }

  const previewHtml =
    mode === "html"
      ? rawHtml
      : renderBlocksToHtml(blocks, template?.subject ?? "Preview");

  if (!template) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background text-foreground">
        <div className="w-8 h-8 border-4 border-apple-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-6 py-3.5 bg-apple-card/85 backdrop-blur-md text-foreground border-b border-apple-border z-30 shrink-0 select-none">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/templates" className="p-2 hover:bg-foreground/[0.04] text-foreground/80 hover:text-foreground rounded-full transition-all active:scale-95">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="space-y-0.5">
            <p className="font-bold text-[14.5px] leading-none tracking-tight">{template.name}</p>
            <p className="text-xs text-foreground/45 font-medium">{template.subject || "No subject Line"}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Mode Toggle */}
          <div className="flex bg-foreground/[0.04] border border-apple-border rounded-xl p-0.5 shadow-sm">
            <button
              onClick={() => setEditorMode("visual")}
              className={`px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 rounded-lg transition-all cursor-pointer ${
                mode === "visual"
                  ? "bg-apple-card text-foreground shadow-sm border border-apple-border/50"
                  : "text-foreground/50 hover:text-foreground"
              }`}
            >
              <Monitor className="w-3.5 h-3.5" /> Visual
            </button>
            <button
              onClick={() => setEditorMode("html")}
              className={`px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 rounded-lg transition-all cursor-pointer ${
                mode === "html"
                  ? "bg-apple-card text-foreground shadow-sm border border-apple-border/50"
                  : "text-foreground/50 hover:text-foreground"
              }`}
            >
              <Code2 className="w-3.5 h-3.5" /> HTML Source
            </button>
          </div>

          {/* Preview Device */}
          <div className="flex bg-foreground/[0.04] border border-apple-border rounded-xl p-0.5 shadow-sm">
            <button
              onClick={() => setPreviewDevice("desktop")}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                previewDevice === "desktop"
                  ? "bg-apple-card text-apple-orange shadow-sm border border-apple-border/50"
                  : "text-foreground/50 hover:text-foreground"
              }`}
              title="Desktop Preview"
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPreviewDevice("mobile")}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                previewDevice === "mobile"
                  ? "bg-apple-card text-apple-orange shadow-sm border border-apple-border/50"
                  : "text-foreground/50 hover:text-foreground"
              }`}
              title="Mobile Preview"
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setPreviewOpen(true)}
            className="text-xs font-semibold"
          >
            <Eye className="w-3.5 h-3.5" /> Preview
          </Button>

          <Button
            size="sm"
            onClick={handleSave}
            loading={saving}
            className="text-xs font-semibold shadow-md"
          >
            <Save className="w-3.5 h-3.5" /> Save Template
          </Button>
        </div>
      </header>


      {/* Builder Body */}
      {mode === "visual" ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragOver={handleDragOver}
        >
          <div className="flex flex-1 overflow-hidden">
            {/* Left: Element Panel */}
            <ElementPanel onAutoSetLogo={handleAutoSetLogo} />

            {/* Center: Canvas */}
            <SortableContext
              items={blocks.map((b) => b.id)}
              strategy={verticalListSortingStrategy}
            >
              <Canvas
                blocks={blocks}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onDelete={deleteBlock}
                onDuplicate={duplicateBlock}
                onUpdateBlock={updateBlock}
                device={previewDevice}
                onFreeImageDrop={handleFreeImageDrop}
              />
            </SortableContext>

            {/* Right: Properties Panel */}
            <PropertiesPanel
              block={selectedBlock}
              onChange={(updates) => {
                if (selectedId) updateBlock(selectedId, updates);
              }}
            />
          </div>

          <DragOverlay>
            {activeId && (
              <div className="bg-white border-2 border-black px-4 py-2 text-sm font-bold opacity-80 shadow-lg">
                Moving block…
              </div>
            )}
          </DragOverlay>
        </DndContext>
      ) : (
        <HtmlEditor
          html={rawHtml}
          onChange={handleHtmlChange}
          previewHtml={previewHtml}
          device={previewDevice}
        />
      )}

      {/* Preview Modal */}
      <PreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        html={previewHtml}
        device={previewDevice}
        onDeviceChange={setPreviewDevice}
      />
    </div>
  );
}

function createDefaultBlock(type: EmailBlock["type"] | string, preset?: string): EmailBlock {
  const id = uuidv4();
  switch (type) {
    case "text": {
      if (preset === "code") return { id, type: "text", content: "<pre style='font-family:monospace;background:#f4f4f4;padding:12px;border-radius:4px;overflow-x:auto;'>your code here</pre>", styles: { paddingTop: 8, paddingRight: 16, paddingBottom: 8, paddingLeft: 16, background: "#ffffff" } };
      if (preset === "pre") return { id, type: "text", content: "<pre>Preformatted text</pre>", styles: { paddingTop: 8, paddingRight: 16, paddingBottom: 8, paddingLeft: 16, background: "#ffffff" } };
      if (preset === "link") return { id, type: "text", content: "<p><a href='https://example.com' style='color:#f97316;'>Click here to learn more &rarr;</a></p>", styles: { paddingTop: 8, paddingRight: 24, paddingBottom: 8, paddingLeft: 24, fontSize: 15, color: "#1a1a1a", background: "#ffffff", textAlign: "left" } };
      return { id, type: "text", content: "<p>Edit this text. Click to select and use the properties panel to style it.</p>", styles: { paddingTop: 16, paddingRight: 24, paddingBottom: 16, paddingLeft: 24, fontSize: 16, color: "#1a1a1a", background: "#ffffff", textAlign: "left", lineHeight: 1.6 } };
    }
    case "heading": {
      const levelMap: Record<string, number> = { h1: 1, h2: 2, h3: 3, h4: 4 };
      const level = levelMap[preset ?? "h2"] ?? 2;
      const sizeMap: Record<number, number> = { 1: 36, 2: 28, 3: 22, 4: 18 };
      return { id, type: "heading", level: level as 1 | 2 | 3 | 4, content: `Heading ${level}`, styles: { paddingTop: 12, paddingRight: 24, paddingBottom: 12, paddingLeft: 24, fontSize: sizeMap[level], color: "#111111", background: "#ffffff", textAlign: "left", fontWeight: 700 } };
    }
    case "quote":
      return { id, type: "quote", content: "Your inspiring quote goes here...", styles: { paddingTop: 16, paddingRight: 24, paddingBottom: 16, paddingLeft: 24, fontSize: 18, color: "#333", background: "#fafafa", accentColor: "#f97316", lineHeight: 1.6 } };
    case "list": {
      const listType = preset === "numbered" ? "numbered" : preset === "check" ? "check" : "bullet";
      return { id, type: "list", listType, items: ["First item", "Second item", "Third item"], styles: { paddingTop: 8, paddingRight: 24, paddingBottom: 8, paddingLeft: 24, fontSize: 15, color: "#333", background: "#ffffff" } };
    }
    case "image":
      return { id, type: "image", src: "https://placehold.co/600x200/f4f4f4/999?text=Your+Image", alt: "Image", width: 600, styles: { paddingTop: 0, paddingRight: 0, paddingBottom: 0, paddingLeft: 0, textAlign: "center", background: "#ffffff" } };
    case "image-caption":
      return { id, type: "image-caption", src: "https://placehold.co/600x200/f4f4f4/999?text=Image", alt: "Image", caption: "Caption text here", styles: { paddingTop: 0, paddingRight: 0, paddingBottom: 16, paddingLeft: 0, background: "#ffffff" } };
    case "video":
      return { id, type: "video", src: "https://placehold.co/600x338/1a1a1a/666?text=Video+Thumbnail", alt: "Watch video", videoUrl: "https://", styles: { paddingTop: 0, paddingRight: 0, paddingBottom: 0, paddingLeft: 0, background: "#ffffff" } };
    case "button": {
      if (preset === "outline") return { id, type: "button", content: "Learn More", href: "https://", styles: { paddingTop: 14, paddingRight: 28, paddingBottom: 14, paddingLeft: 28, background: "transparent", color: "#f97316", fontSize: 16, fontWeight: 700, borderRadius: 6, border: "2px solid #f97316", textAlign: "center", wrapperBackground: "#ffffff" } };
      if (preset === "ghost") return { id, type: "button", content: "Read More", href: "https://", styles: { paddingTop: 12, paddingRight: 24, paddingBottom: 12, paddingLeft: 24, background: "transparent", color: "#333", fontSize: 15, fontWeight: 600, borderRadius: 4, border: "1px solid #ccc", textAlign: "center", wrapperBackground: "#ffffff" } };
      return { id, type: "button", content: "Click Here", href: "https://", styles: { paddingTop: 14, paddingRight: 28, paddingBottom: 14, paddingLeft: 28, background: "#f97316", color: "#ffffff", fontSize: 16, fontWeight: 700, borderRadius: 6, border: "none", textAlign: "center", wrapperBackground: "#ffffff" } };
    }
    case "button-group":
      return { id, type: "button-group", buttons: [{ label: "Primary", href: "#", background: "#f97316", color: "#fff", borderRadius: 6 }, { label: "Secondary", href: "#", background: "transparent", color: "#f97316", border: "2px solid #f97316", borderRadius: 6 }], styles: { paddingTop: 16, paddingRight: 24, paddingBottom: 16, paddingLeft: 24, textAlign: "center", background: "#ffffff" } };
    case "divider": {
      const styleMap: Record<string, string> = { dashed: "dashed", dotted: "dotted", thick: "solid" };
      const borderStyle = styleMap[preset ?? ""] ?? "solid";
      const borderWidth = preset === "thick" ? 4 : 1;
      return { id, type: "divider", styles: { paddingTop: 8, paddingRight: 24, paddingBottom: 8, paddingLeft: 24, borderWidth, borderStyle, borderColor: "#e0e0e0", background: "#ffffff" } };
    }
    case "spacer": {
      const h = preset === "sm" ? 16 : preset === "lg" ? 64 : 32;
      return { id, type: "spacer", styles: { height: h } };
    }
    case "columns": {
      const widths = preset === "left-wide" ? ["30%", "70%"] : preset === "right-wide" ? ["70%", "30%"] : ["50%", "50%"];
      return { id, type: "columns", columns: [
        [{ id: uuidv4(), type: "text", content: "<p>Column 1</p>", styles: { paddingTop: 16, paddingRight: 12, paddingBottom: 16, paddingLeft: 12, fontSize: 14, color: "#1a1a1a", background: "#ffffff" } }],
        [{ id: uuidv4(), type: "text", content: "<p>Column 2</p>", styles: { paddingTop: 16, paddingRight: 12, paddingBottom: 16, paddingLeft: 12, fontSize: 14, color: "#1a1a1a", background: "#ffffff" } }],
      ], styles: { colWidths: widths } as Record<string, string[]> };
    }
    case "columns3":
      return { id, type: "columns3", columns: [
        [{ id: uuidv4(), type: "text", content: "<p>Col 1</p>", styles: { paddingTop: 16, paddingRight: 8, paddingBottom: 16, paddingLeft: 8, fontSize: 14, color: "#1a1a1a" } }],
        [{ id: uuidv4(), type: "text", content: "<p>Col 2</p>", styles: { paddingTop: 16, paddingRight: 8, paddingBottom: 16, paddingLeft: 8, fontSize: 14, color: "#1a1a1a" } }],
        [{ id: uuidv4(), type: "text", content: "<p>Col 3</p>", styles: { paddingTop: 16, paddingRight: 8, paddingBottom: 16, paddingLeft: 8, fontSize: 14, color: "#1a1a1a" } }],
      ] };
    case "columns4":
      return { id, type: "columns4", columns: [
        [{ id: uuidv4(), type: "text", content: "<p>1</p>", styles: { paddingTop: 12, paddingRight: 8, paddingBottom: 12, paddingLeft: 8, fontSize: 13, color: "#1a1a1a" } }],
        [{ id: uuidv4(), type: "text", content: "<p>2</p>", styles: { paddingTop: 12, paddingRight: 8, paddingBottom: 12, paddingLeft: 8, fontSize: 13, color: "#1a1a1a" } }],
        [{ id: uuidv4(), type: "text", content: "<p>3</p>", styles: { paddingTop: 12, paddingRight: 8, paddingBottom: 12, paddingLeft: 8, fontSize: 13, color: "#1a1a1a" } }],
        [{ id: uuidv4(), type: "text", content: "<p>4</p>", styles: { paddingTop: 12, paddingRight: 8, paddingBottom: 12, paddingLeft: 8, fontSize: 13, color: "#1a1a1a" } }],
      ] };
    case "section": {
      if (preset === "dark") return { id, type: "section", content: "<p style='color:#fff;text-align:center;margin:0;font-size:16px;'>Dark section — drop content here</p>", styles: { paddingTop: 32, paddingRight: 24, paddingBottom: 32, paddingLeft: 24, background: "#1a1a1a" } };
      if (preset === "accent") return { id, type: "section", content: "", styles: { paddingTop: 8, paddingRight: 0, paddingBottom: 8, paddingLeft: 0, background: "#f97316" } };
      if (preset === "gradient") return { id, type: "section", content: "", styles: { paddingTop: 32, paddingRight: 24, paddingBottom: 32, paddingLeft: 24, gradientStart: "#f97316", gradientEnd: "#ef4444", gradientDir: "to right" } };
      return { id, type: "section", content: "", styles: { paddingTop: 24, paddingRight: 24, paddingBottom: 24, paddingLeft: 24, background: "#f8f8f8" } };
    }
    case "social":
      return { id, type: "social", socialLinks: [
        { label: "Twitter", url: "https://twitter.com", icon: "https://cdn.simpleicons.org/x/000000" },
        { label: "LinkedIn", url: "https://linkedin.com", icon: "https://cdn.simpleicons.org/linkedin/0077B5" },
        { label: "Instagram", url: "https://instagram.com", icon: "https://cdn.simpleicons.org/instagram/E4405F" },
      ], styles: { paddingTop: 16, paddingRight: 24, paddingBottom: 16, paddingLeft: 24, textAlign: "center", background: "#ffffff" } };
    case "hero": {
      if (preset === "gradient") return { id, type: "hero", content: "Your Amazing Headline", heroSubtext: "Supporting text goes here", heroButtonLabel: "Get Started", heroButtonHref: "https://", heroButtonBg: "#fff", styles: { paddingTop: 56, paddingRight: 32, paddingBottom: 56, paddingLeft: 32, color: "#fff", textAlign: "center", gradientStart: "#f97316", gradientEnd: "#ef4444", gradientDir: "135deg" } };
      return { id, type: "hero", content: "Your Amazing Headline", heroSubtext: "Supporting text goes here. Describe your value proposition.", heroButtonLabel: "Get Started", heroButtonHref: "https://", heroButtonBg: "#f97316", styles: { paddingTop: 56, paddingRight: 32, paddingBottom: 56, paddingLeft: 32, background: "#1a1a1a", color: "#ffffff", textAlign: "center" } };
    }
    case "feature":
      return { id, type: "feature", featureIcon: "⚡", content: "Feature Title", heroSubtext: "Describe this feature in a brief sentence or two.", styles: { paddingTop: 24, paddingRight: 24, paddingBottom: 24, paddingLeft: 24, background: "#ffffff", textAlign: "center" } };
    case "card":
      return { id, type: "card", src: "https://placehold.co/600x180/f4f4f4/999?text=Card+Image", alt: "Card", content: "Card Title", heroSubtext: "Card description text goes here.", heroButtonLabel: "Read More", heroButtonHref: "https://", styles: { paddingTop: 0, paddingRight: 0, paddingBottom: 0, paddingLeft: 0, background: "#ffffff", borderRadius: 8, accentColor: "#f97316" } };
    case "testimonial":
      return { id, type: "testimonial", content: "This product completely changed how we work. Absolutely amazing!", author: "Jane Smith", authorRole: "CEO, Acme Inc.", styles: { paddingTop: 32, paddingRight: 32, paddingBottom: 32, paddingLeft: 32, background: "#f9fafb", fontSize: 18 } };
    case "callout":
      return { id, type: "callout", calloutIcon: "💡", content: "<strong>Pro Tip:</strong> This is an important callout message.", styles: { paddingTop: 16, paddingRight: 24, paddingBottom: 16, paddingLeft: 24, background: "#fff7ed", accentColor: "#f97316", fontSize: 15 } };
    case "stats":
      return { id, type: "stats", stats: [{ value: "10K+", label: "Customers" }, { value: "99%", label: "Satisfaction" }, { value: "24/7", label: "Support" }], styles: { paddingTop: 16, paddingRight: 24, paddingBottom: 16, paddingLeft: 24, background: "#ffffff", accentColor: "#f97316" } };
    case "coupon":
      return { id, type: "coupon", couponCode: "SAVE20", couponDiscount: "20% OFF", content: "Use this exclusive offer on your next order", couponExpiry: "Dec 31, 2025", styles: { paddingTop: 24, paddingRight: 24, paddingBottom: 24, paddingLeft: 24, background: "#ffffff", accentColor: "#f97316" } };
    case "countdown":
      return { id, type: "countdown", content: "Offer ends in:", countdownTarget: new Date(Date.now() + 7 * 86400000).toISOString(), styles: { paddingTop: 32, paddingRight: 24, paddingBottom: 32, paddingLeft: 24, background: "#1a1a1a", accentColor: "#f97316" } };
    case "progress":
      return { id, type: "progress", progressLabel: "Campaign Goal", progressValue: 65, styles: { paddingTop: 16, paddingRight: 24, paddingBottom: 16, paddingLeft: 24, background: "#ffffff", accentColor: "#f97316" } };
    case "table":
      return { id, type: "table", tableRows: [
        { cells: ["Product", "Quantity", "Price"], isHeader: true },
        { cells: ["Item One", "2", "$10.00"] },
        { cells: ["Item Two", "1", "$25.00"] },
      ], styles: { paddingTop: 0, paddingRight: 0, paddingBottom: 0, paddingLeft: 0, background: "#ffffff" } };
    case "html":
      return { id, type: "html", rawHtml: "<!-- Add your custom HTML here -->" };
    case "badge":
      return { id, type: "badge", content: "NEW", badgeColor: "#f97316", styles: { paddingTop: 12, paddingRight: 24, paddingBottom: 12, paddingLeft: 24, textAlign: "center", background: "#ffffff", fontSize: 13 } };
    case "emailheader":
      return { id, type: "emailheader", companyName: "Your Company", styles: { paddingTop: 24, paddingRight: 24, paddingBottom: 24, paddingLeft: 24, background: "#1a1a1a", color: "#ffffff", textAlign: "center", fontSize: 22 } };
    case "emailfooter":
      return { id, type: "emailfooter", address: "123 Main St, City, State 12345", unsubscribeUrl: "#", styles: { paddingTop: 24, paddingRight: 24, paddingBottom: 24, paddingLeft: 24, background: "#f4f4f4" } };
    default:
      return { id, type: "text", content: "<p>Block</p>" };
  }
}
