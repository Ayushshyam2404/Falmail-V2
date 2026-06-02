/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState, useRef } from "react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatDate } from "@/lib/utils";
import { Upload, Trash2, Image as ImageIcon, Copy } from "lucide-react";
import { toast } from "sonner";
import type { Asset } from "@/types";

export default function AssetsPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function load() {
    const data = await fetch("/api/assets").then((r) => r.json());
    setAssets(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/assets", { method: "POST", body: fd });
      if (!res.ok) {
        const d = await res.json();
        toast.error(`Failed to upload ${file.name}: ${d.error}`);
      }
    }
    setUploading(false);
    toast.success("Upload complete!");
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this asset?")) return;
    await fetch(`/api/assets/${id}`, { method: "DELETE" });
    toast.success("Deleted");
    load();
  }

  function handleCopyUrl(url: string) {
    navigator.clipboard.writeText(window.location.origin + url);
    toast.success("URL copied to clipboard!");
  }

  function formatSize(bytes: number) {
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Assets"
        subtitle="Manage images and brand assets"
        actions={
          <>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleUpload(e.target.files)}
            />
            <Button onClick={() => inputRef.current?.click()} loading={uploading} className="shadow-md">
              <Upload className="w-4 h-4" /> Upload Image
            </Button>
          </>
        }
      />

      {/* Drop Zone */}
      <div
        className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 cursor-pointer ${
          dragOver
            ? "border-apple-blue bg-apple-blue/5 scale-[0.99] shadow-sm shadow-apple-blue/5"
            : "border-apple-border hover:border-apple-border-strong hover:bg-foreground/[0.015]"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleUpload(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
      >
        <ImageIcon className="w-10 h-10 mx-auto mb-3 text-apple-blue animate-pulse" />
        <p className="font-bold text-[15px] text-foreground tracking-tight">Drag & drop brand images here, or click to browse</p>
        <p className="text-xs text-foreground/45 mt-1.5 font-medium">Max 5MB per file · JPG, PNG, GIF, WebP, SVG</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-4 border-apple-blue border-t-transparent rounded-full animate-spin" />
        </div>
      ) : assets.length === 0 ? (
        <Card className="border-dashed border-apple-border-strong/50">
          <div className="p-16 text-center text-foreground/40 font-medium">
            No assets uploaded yet. Add some brand images.
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {assets.map((a) => (
            <Card key={a.id} className="group overflow-hidden flex flex-col hover:shadow-md hover:border-apple-border-strong transition-all select-none">
              <div className="h-36 bg-foreground/[0.01] border-b border-apple-border flex items-center justify-center overflow-hidden rounded-t-2xl relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={a.url} alt={a.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-mono bg-apple-blur-bg border border-apple-border text-foreground/50">
                  {formatSize(a.size)}
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-[13px] font-semibold text-foreground truncate tracking-tight">{a.name}</p>
                  <p className="text-[10px] text-foreground/40 font-medium mt-0.5">Uploaded {formatDate(a.createdAt)}</p>
                </div>
                <div className="flex gap-2 pt-2 border-t border-apple-border">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs py-1.5 font-semibold"
                    onClick={() => handleCopyUrl(a.url)}
                  >
                    <Copy className="w-3 h-3 text-apple-blue" /> Copy URL
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(a.id)}
                    className="hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20 p-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
