"use client";

import dynamic from "next/dynamic";
import { useTheme } from "../ui/ThemeContext";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center flex-1 bg-apple-card text-foreground">
      <div className="w-8 h-8 border-4 border-apple-blue border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

interface HtmlEditorProps {
  html: string;
  onChange: (html: string) => void;
  previewHtml: string;
  device: "desktop" | "mobile";
}

export function HtmlEditor({ html, onChange, previewHtml, device }: HtmlEditorProps) {
  const iframeWidth = device === "mobile" ? 375 : "100%";
  const { theme } = useTheme();

  return (
    <div className="flex flex-1 overflow-hidden select-none">
      {/* Monaco Editor */}
      <div className="w-1/2 flex flex-col border-r border-apple-border">
        <div className="px-4 py-3 bg-apple-card border-b border-apple-border">
          <p className="text-[10px] font-bold text-foreground/45 uppercase tracking-wider ml-0.5">HTML Source Code</p>
        </div>
        <div className="flex-1 overflow-hidden">
          <MonacoEditor
            height="100%"
            language="html"
            value={html}
            onChange={(val) => onChange(val ?? "")}
            theme={theme === "dark" ? "vs-dark" : "light"}
            options={{
              fontSize: 13,
              minimap: { enabled: false },
              wordWrap: "on",
              lineNumbers: "on",
              scrollBeyondLastLine: false,
              padding: { top: 12, bottom: 12 },
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            }}
          />
        </div>
      </div>

      {/* Live Preview */}
      <div className="w-1/2 flex flex-col bg-foreground/[0.015] dark:bg-zinc-950/20 overflow-auto relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-[var(--apple-glow)] rounded-full blur-[100px] pointer-events-none -z-10" />

        <div className="px-4 py-3 bg-apple-card border-b border-apple-border">
          <p className="text-[10px] font-bold text-foreground/45 uppercase tracking-wider ml-0.5">Live Preview Simulator</p>
        </div>
        <div className="flex-1 overflow-auto flex items-start justify-center p-6">
          <div
            style={{ width: iframeWidth }}
            className={`bg-white shadow-md border border-apple-border transition-all duration-300 ${
              device === "mobile"
                ? "rounded-[36px] p-3 border-[10px] border-zinc-800 dark:border-zinc-900 shadow-xl"
                : "rounded-xl overflow-hidden"
            }`}
          >
            <div className={`${device === "mobile" ? "rounded-xl overflow-hidden border border-zinc-100 dark:border-zinc-800" : ""}`}>
              <iframe
                srcDoc={previewHtml}
                style={{
                  width: "100%",
                  minHeight: 520,
                  border: "none",
                  display: "block",
                }}
                title="Live HTML Preview"
                sandbox="allow-same-origin"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
