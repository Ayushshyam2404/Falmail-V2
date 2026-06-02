"use client";

import { Monitor, Smartphone, X } from "lucide-react";

interface PreviewModalProps {
  open: boolean;
  onClose: () => void;
  html: string;
  device: "desktop" | "mobile";
  onDeviceChange: (device: "desktop" | "mobile") => void;
}

export function PreviewModal({
  open,
  onClose,
  html,
  device,
  onDeviceChange,
}: PreviewModalProps) {
  if (!open) return null;

  const iframeWidth = device === "mobile" ? 375 : 650;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-md flex flex-col animate-fade-in select-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between px-6 py-4 bg-apple-card text-foreground border-b border-apple-border shadow-sm">
        <p className="font-bold text-[15px] tracking-tight">Email Preview Simulator</p>
        <div className="flex items-center gap-4">
          {/* Device Tabs */}
          <div className="flex bg-foreground/[0.04] border border-apple-border rounded-xl p-0.5">
            <button
              onClick={() => onDeviceChange("desktop")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                device === "desktop"
                  ? "bg-apple-card text-apple-blue shadow-sm border border-apple-border/50"
                  : "text-foreground/50 hover:text-foreground"
              }`}
            >
              <Monitor className="w-3.5 h-3.5" /> Desktop
            </button>
            <button
              onClick={() => onDeviceChange("mobile")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                device === "mobile"
                  ? "bg-apple-card text-apple-blue shadow-sm border border-apple-border/50"
                  : "text-foreground/50 hover:text-foreground"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" /> Mobile
            </button>
          </div>
          
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-foreground/50 hover:text-foreground hover:bg-foreground/[0.06] transition-colors cursor-pointer active:scale-90"
            title="Close Preview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Preview area */}
      <div className="flex-1 overflow-y-auto flex items-start justify-center py-10 px-4 bg-foreground/[0.02] dark:bg-zinc-950/20 relative">
        {/* Ambient Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[var(--apple-glow)] rounded-full blur-[120px] pointer-events-none -z-10" />

        <div
          style={{ width: iframeWidth }}
          className={`bg-white shadow-lg border border-apple-border transition-all duration-300 ${
            device === "mobile"
              ? "rounded-[40px] p-3 border-[12px] border-zinc-800 dark:border-zinc-900 shadow-xl"
              : "rounded-2xl overflow-hidden"
          }`}
        >
          {/* Mobile phone speaker representation */}
          {device === "mobile" && (
            <div className="flex justify-center mb-3">
              <div className="w-20 h-4 bg-zinc-800 dark:bg-zinc-900 rounded-full flex items-center justify-center gap-1.5 relative">
                <div className="w-12 h-1 bg-zinc-700 dark:bg-zinc-800 rounded-full" />
                <div className="w-1.5 h-1.5 bg-zinc-700 dark:bg-zinc-800 rounded-full" />
              </div>
            </div>
          )}

          <div className={`${device === "mobile" ? "rounded-2xl overflow-hidden border border-zinc-100 dark:border-zinc-800" : ""}`}>
            <iframe
              srcDoc={html}
              style={{
                width: "100%",
                minHeight: device === "mobile" ? 560 : 640,
                border: "none",
                display: "block",
              }}
              title="Email Preview Simulator"
              sandbox="allow-same-origin"
            />
          </div>

          {/* Mobile phone home bar representation */}
          {device === "mobile" && (
            <div className="flex justify-center mt-3 mb-1">
              <div className="w-24 h-1 bg-zinc-700 dark:bg-zinc-800 rounded-full animate-pulse" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
