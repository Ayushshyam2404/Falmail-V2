/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState, useCallback } from "react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { Plus, Edit2, Trash2, LayoutTemplate } from "lucide-react";
import { toast } from "sonner";
import type { Template, EmailBlock } from "@/types";

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");

  const load = useCallback(async () => {
    const data = await fetch("/api/templates").then((r) => r.json());
    setTemplates(data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleCreate() {
    if (!name) { toast.error("Name required"); return; }
    setCreating(true);
    const res = await fetch("/api/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, subject }),
    });
    const data = await res.json();
    setCreating(false);
    if (!res.ok) { toast.error(data.error); return; }
    toast.success("Template created! Opening builder...");
    setCreateOpen(false);
    setName("");
    setSubject("");
    window.open(`/builder/${data.id}`, "_blank");
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this template?")) return;
    const res = await fetch(`/api/templates/${id}`, { method: "DELETE" });
    if (res.ok) { toast.success("Deleted"); load(); }
    else toast.error("Failed to delete");
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Templates"
        subtitle="Build and manage email templates"
        actions={
          <Button onClick={() => setCreateOpen(true)} className="shadow-md">
            <Plus className="w-4 h-4" /> New Template
          </Button>
        }
      />

      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-4 border-apple-orange border-t-transparent rounded-full animate-spin" />
        </div>
      ) : templates.length === 0 ? (
        <Card className="border-dashed border-apple-border-strong/50">
          <div className="p-16 text-center flex flex-col items-center justify-center">
            <div className="w-14 h-14 bg-foreground/[0.04] border border-apple-border rounded-2xl flex items-center justify-center mb-4">
              <LayoutTemplate className="w-6 h-6 text-apple-orange" />
            </div>
            <p className="text-lg font-bold text-foreground tracking-tight mb-1">No templates yet</p>
            <p className="text-xs text-foreground/45 font-medium mb-5">Create a template using our premium email builder.</p>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="w-4 h-4" /> Create your first template
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((t) => (
            <Card key={t.id} hoverable className="flex flex-col group overflow-hidden active:scale-[0.99] transition-all">
              {/* Preview thumbnail */}
              <div className="h-44 bg-foreground/[0.02] border-b border-apple-border flex items-center justify-center overflow-hidden rounded-t-2xl relative">
                {t.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.thumbnail} alt={t.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <TemplateMiniWireframe blocks={t.blocks} />
                )}
                {/* Frosted badge with template id */}
                <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-mono bg-apple-blur-bg border border-apple-border text-foreground/50 z-20">
                  ID: {t.id.slice(0, 8)}
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-semibold text-foreground text-[15px] truncate tracking-tight">{t.name}</p>
                  {t.subject ? (
                    <p className="text-xs text-foreground/50 truncate font-medium">{t.subject}</p>
                  ) : (
                    <p className="text-xs text-foreground/30 italic font-medium">No default subject</p>
                  )}
                  <p className="text-[11px] text-foreground/40 font-medium pt-1">Updated {formatDate(t.updatedAt)}</p>
                </div>
                <div className="flex items-center gap-2 border-t border-apple-border pt-3 mt-1">
                  <Link href={`/builder/${t.id}`} target="_blank" className="flex-1">
                    <Button variant="outline" size="sm" className="w-full text-xs font-semibold py-2">
                      <Edit2 className="w-3 h-3 text-apple-orange" /> Open Builder
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(t.id)}
                    className="hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20 py-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* New Template Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New Template">
        <div className="flex flex-col gap-4">
          <Input
            label="Template Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Monthly Newsletter"
            autoFocus
          />
          <Input
            label="Default Subject Line"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Your June Update"
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-apple-border">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} loading={creating}>Create & Open Builder</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function TemplateMiniWireframe({ blocks }: { blocks: EmailBlock[] }) {
  if (!blocks || blocks.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 text-foreground/30 font-semibold text-xs uppercase tracking-wider select-none">
        <LayoutTemplate className="w-6 h-6 text-foreground/20" />
        <span>No Preview</span>
      </div>
    );
  }

  // Take the first 5 blocks to create a compact preview
  const previewBlocks = blocks.slice(0, 5);

  return (
    <div className="w-full h-full p-4.5 flex flex-col gap-2 bg-white dark:bg-zinc-900 border border-apple-border rounded-t-2xl overflow-hidden select-none relative">
      {/* Visual background pattern/glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-foreground/[0.01] to-transparent pointer-events-none" />

      {previewBlocks.map((block, idx) => {
        const s = block.styles ?? {};
        
        switch (block.type) {
          case "emailheader":
          case "image":
          case "free-image":
            return (
              <div key={block.id || idx} className="flex justify-center py-0.5 shrink-0">
                <div className="w-16 h-7 rounded bg-foreground/[0.04] border border-apple-border flex items-center justify-center">
                  <div className="w-5 h-2 rounded-full bg-foreground/[0.08]" />
                </div>
              </div>
            );
          case "heading":
            return (
              <div key={block.id || idx} className="flex flex-col gap-1 w-full mt-0.5 shrink-0">
                <div className="h-1.5 rounded bg-foreground/[0.12] w-[70%]" />
                <div className="h-1.5 rounded bg-foreground/[0.12] w-[45%]" />
              </div>
            );
          case "text":
            return (
              <div key={block.id || idx} className="flex flex-col gap-1.5 w-full mt-0.5 shrink-0">
                <div className="h-1.5 rounded bg-foreground/[0.05] w-full" />
                <div className="h-1.5 rounded bg-foreground/[0.05] w-[85%]" />
              </div>
            );
          case "button":
            return (
              <div key={block.id || idx} className="flex justify-center my-0.5 shrink-0">
                <div 
                  style={{ backgroundColor: s.background || "#f97316" }}
                  className="rounded-full w-24 h-4 opacity-85 shadow-sm shrink-0" 
                />
              </div>
            );
          case "divider":
            return (
              <div key={block.id || idx} className="w-full border-t border-apple-border/50 my-1.5 shrink-0" />
            );
          case "spacer":
            return (
              <div key={block.id || idx} style={{ height: Math.min(8, (s.height ?? 16) / 4) }} className="shrink-0" />
            );
          case "columns":
          case "columns3":
          case "columns4":
            return (
              <div key={block.id || idx} className="grid grid-cols-2 gap-2 mt-0.5 shrink-0">
                <div className="flex flex-col gap-1">
                  <div className="h-1.5 rounded bg-foreground/[0.05] w-full" />
                  <div className="h-1.5 rounded bg-foreground/[0.05] w-[80%]" />
                </div>
                <div className="flex flex-col gap-1">
                  <div className="h-1.5 rounded bg-foreground/[0.05] w-full" />
                  <div className="h-1.5 rounded bg-foreground/[0.05] w-[60%]" />
                </div>
              </div>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
