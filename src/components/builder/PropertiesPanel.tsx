/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import type { EmailBlock, BlockStyles, SocialLink } from "@/types";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

interface PropertiesPanelProps {
  block: EmailBlock | null;
  onChange: (updates: Partial<EmailBlock>) => void;
}

function StyleInput({ label, value, onChange, type = "text" }: { label: string; value: string | number | undefined; onChange: (val: string) => void; type?: string }) {
  return (
    <div className="flex flex-col gap-1 w-full">
      <label className="text-[10px] font-bold uppercase tracking-wider text-foreground/45 ml-0.5">{label}</label>
      <input
        type={type}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-1.5 border border-apple-input-border rounded-xl text-xs text-foreground bg-apple-input-bg focus:outline-none focus:bg-background focus:border-apple-blue focus:ring-4 focus:ring-apple-blue/15 transition-all duration-200"
      />
    </div>
  );
}

function ColorInput({ label, value, onChange }: { label: string; value: string | undefined; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-1 w-full">
      <label className="text-[10px] font-bold uppercase tracking-wider text-foreground/45 ml-0.5">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value ?? "#000000"}
          onChange={(e) => onChange(e.target.value)}
          className="w-8 h-8 border border-apple-input-border rounded-xl cursor-pointer p-0.5 bg-apple-input-bg hover:scale-105 transition-transform"
        />
        <input
          type="text"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-3 py-1.5 border border-apple-input-border rounded-xl text-xs font-mono text-foreground bg-apple-input-bg focus:outline-none focus:bg-background focus:border-apple-blue focus:ring-4 focus:ring-apple-blue/15 transition-all duration-200"
        />
      </div>
    </div>
  );
}

function AlignSelect({ value, onChange }: { value: string | undefined; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-1 w-full">
      <label className="text-[10px] font-bold uppercase tracking-wider text-foreground/45 ml-0.5">Align</label>
      <select
        value={value ?? "left"}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-1.5 border border-apple-input-border rounded-xl text-xs text-foreground bg-apple-input-bg cursor-pointer focus:outline-none focus:bg-background focus:border-apple-blue transition-all duration-200"
      >
        <option value="left">Left</option>
        <option value="center">Center</option>
        <option value="right">Right</option>
      </select>
    </div>
  );
}

function PaddingInputs({ styles, onChange }: { styles: BlockStyles; onChange: (s: BlockStyles) => void }) {
  return (
    <div className="w-full">
      <p className="text-[10px] font-bold uppercase tracking-wider text-foreground/45 mb-2 ml-0.5">Padding (px)</p>
      <div className="grid grid-cols-2 gap-2">
        {(["paddingTop", "paddingRight", "paddingBottom", "paddingLeft"] as const).map((k) => (
          <div key={k} className="flex flex-col gap-1">
            <label className="text-[10px] text-foreground/40 font-medium capitalize ml-0.5">{k.replace("padding", "")}</label>
            <input
              type="number"
              value={styles[k] ?? 0}
              onChange={(e) => onChange({ ...styles, [k]: Number(e.target.value) })}
              className="w-full px-3 py-1 border border-apple-input-border rounded-xl text-xs text-foreground bg-apple-input-bg focus:outline-none focus:bg-background focus:border-apple-blue focus:ring-4 focus:ring-apple-blue/15 transition-all duration-200"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border border-apple-border rounded-2xl bg-foreground/[0.005] overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-foreground/50 hover:text-foreground hover:bg-foreground/[0.02] transition-colors cursor-pointer select-none"
      >
        {title}
        <span className="text-foreground/30 text-xs font-semibold">{open ? "▲" : "▼"}</span>
      </button>
      {open && <div className="flex flex-col gap-3.5 px-4 pb-4 pt-1 border-t border-apple-border/50">{children}</div>}
    </div>
  );
}

export function PropertiesPanel({ block, onChange }: PropertiesPanelProps) {
  if (!block) {
    return (
      <aside className="w-64 bg-apple-card border-l border-apple-border flex flex-col overflow-y-auto shrink-0 select-none">
        <div className="px-4 py-4 border-b border-apple-border">
          <p className="text-[10px] font-bold uppercase tracking-wider text-foreground/45 ml-0.5">Properties</p>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-xs text-foreground/35 text-center px-4 font-medium">Select a block to edit its properties</p>
        </div>
      </aside>
    );
  }

  const s = block.styles ?? {};
  const updateStyles = (updates: Partial<BlockStyles>) => onChange({ styles: { ...s, ...updates } });

  return (
    <aside className="w-64 bg-apple-card border-l border-apple-border flex flex-col overflow-y-auto shrink-0 select-none">
      <div className="px-4 py-4 border-b border-apple-border">
        <p className="text-[10px] font-bold uppercase tracking-wider text-foreground/45 ml-0.5 leading-none">{block.type} Properties</p>
      </div>


      <div className="flex flex-col gap-3 p-3">

        {/* ── TEXT ── */}
        {block.type === "text" && (<>
          <Section title="Content">
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">HTML</label>
              <textarea value={block.content ?? ""} onChange={(e) => onChange({ content: e.target.value })}
                className="w-full px-2 py-2 border border-zinc-700 rounded text-xs font-mono text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500 resize-y min-h-[80px]" />
            </div>
          </Section>
          <Section title="Typography">
            <div className="grid grid-cols-2 gap-2">
              <StyleInput label="Font Size" type="number" value={s.fontSize} onChange={(v) => updateStyles({ fontSize: Number(v) })} />
              <AlignSelect value={s.textAlign} onChange={(v) => updateStyles({ textAlign: v as any })} />
            </div>
            <StyleInput label="Line Height" type="number" value={s.lineHeight} onChange={(v) => updateStyles({ lineHeight: Number(v) })} />
            <ColorInput label="Text Color" value={s.color} onChange={(v) => updateStyles({ color: v })} />
            <ColorInput label="Background" value={s.background} onChange={(v) => updateStyles({ background: v })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── HEADING ── */}
        {block.type === "heading" && (<>
          <Section title="Content">
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Text</label>
              <input value={block.content ?? ""} onChange={(e) => onChange({ content: e.target.value })}
                className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" />
            </div>
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Level</label>
              <select value={block.level ?? 2} onChange={(e) => onChange({ level: Number(e.target.value) as any })}
                className="px-2 py-1.5 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500">
                <option value={1}>H1</option><option value={2}>H2</option>
                <option value={3}>H3</option><option value={4}>H4</option>
              </select>
            </div>
          </Section>
          <Section title="Style">
            <div className="grid grid-cols-2 gap-2">
              <StyleInput label="Font Size" type="number" value={s.fontSize} onChange={(v) => updateStyles({ fontSize: Number(v) })} />
              <AlignSelect value={s.textAlign} onChange={(v) => updateStyles({ textAlign: v as any })} />
            </div>
            <ColorInput label="Color" value={s.color} onChange={(v) => updateStyles({ color: v })} />
            <ColorInput label="Background" value={s.background} onChange={(v) => updateStyles({ background: v })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── QUOTE ── */}
        {block.type === "quote" && (<>
          <Section title="Content">
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Quote Text</label>
              <textarea value={block.content ?? ""} onChange={(e) => onChange({ content: e.target.value })}
                className="w-full px-2 py-2 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500 resize-y min-h-[60px]" />
            </div>
          </Section>
          <Section title="Style">
            <StyleInput label="Font Size" type="number" value={s.fontSize} onChange={(v) => updateStyles({ fontSize: Number(v) })} />
            <ColorInput label="Accent Color" value={s.accentColor} onChange={(v) => updateStyles({ accentColor: v })} />
            <ColorInput label="Text Color" value={s.color} onChange={(v) => updateStyles({ color: v })} />
            <ColorInput label="Background" value={s.background} onChange={(v) => updateStyles({ background: v })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── LIST ── */}
        {block.type === "list" && (<>
          <Section title="List Type">
            <div className="flex flex-col gap-1">
              {[["bullet", "Bullet"], ["numbered", "Numbered"], ["check", "Checklist"]].map(([val, lbl]) => (
                <label key={val} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="listType" value={val} checked={block.listType === val} onChange={() => onChange({ listType: val as any })}
                    className="accent-orange-500" />
                  <span className="text-xs text-zinc-300">{lbl}</span>
                </label>
              ))}
            </div>
          </Section>
          <Section title="Items">
            <div className="flex flex-col gap-1.5">
              {(block.items ?? []).map((item, i) => (
                <div key={i} className="flex items-center gap-1">
                  <input value={item} onChange={(e) => { const items = [...(block.items ?? [])]; items[i] = e.target.value; onChange({ items }); }}
                    className="flex-1 px-2 py-1 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" />
                  <button onClick={() => { const items = [...(block.items ?? [])]; items.splice(i, 1); onChange({ items }); }} className="text-red-500 hover:text-red-400">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
              <button onClick={() => onChange({ items: [...(block.items ?? []), "New item"] })}
                className="flex items-center gap-1 text-xs text-orange-500 hover:text-orange-400 mt-1">
                <Plus className="w-3 h-3" /> Add item
              </button>
            </div>
          </Section>
          <Section title="Style">
            <ColorInput label="Accent Color" value={s.accentColor} onChange={(v) => updateStyles({ accentColor: v })} />
            <ColorInput label="Text Color" value={s.color} onChange={(v) => updateStyles({ color: v })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── IMAGE ── */}
        {block.type === "image" && (<>
          <Section title="Source">
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">URL</label>
              <input type="text" value={block.src ?? ""} onChange={(e) => onChange({ src: e.target.value })}
                className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs font-mono text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" placeholder="https://..." />
            </div>
            <StyleInput label="Alt Text" value={block.alt} onChange={(v) => onChange({ alt: v })} />
            <StyleInput label="Width (px)" type="number" value={block.width} onChange={(v) => onChange({ width: Number(v) })} />
          </Section>
          <Section title="Style">
            <AlignSelect value={s.textAlign} onChange={(v) => updateStyles({ textAlign: v as any })} />
            <ColorInput label="Background" value={s.background} onChange={(v) => updateStyles({ background: v })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── FREE PLACEMENT IMAGE / LOGO ── */}
        {block.type === "free-image" && (<>
          <Section title="Source">
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Image / Logo URL</label>
              <input type="text" value={block.src ?? ""} onChange={(e) => onChange({ src: e.target.value })}
                className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs font-mono text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" placeholder="https://..." />
            </div>
            <StyleInput label="Alt Text" value={block.alt} onChange={(v) => onChange({ alt: v })} />
          </Section>
          <Section title="Canvas Settings">
            <div className="flex items-center justify-between text-xs text-zinc-300 font-semibold mb-2">
              <span>Rotation</span>
              <span className="font-mono text-[10px] bg-zinc-800 px-1.5 py-0.5 rounded text-orange-500">{block.freeRotation ?? 0}°</span>
            </div>
            <input type="range" min="-180" max="180" value={block.freeRotation ?? 0} onChange={(e) => onChange({ freeRotation: Number(e.target.value) })}
              className="w-full accent-orange-500 h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer mb-4" />

            <div className="flex items-center justify-between text-xs text-zinc-300 font-semibold mb-2">
              <span>Opacity</span>
              <span className="font-mono text-[10px] bg-zinc-800 px-1.5 py-0.5 rounded text-orange-500">{Math.round((block.freeOpacity ?? 1) * 100)}%</span>
            </div>
            <input type="range" min="0" max="100" value={Math.round((block.freeOpacity ?? 1) * 100)} onChange={(e) => onChange({ freeOpacity: Number(e.target.value) / 100 })}
              className="w-full accent-orange-500 h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer mb-4" />

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">X Position</label>
                <input type="number" value={block.freeX ?? 0} onChange={(e) => onChange({ freeX: Number(e.target.value) })}
                  className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Y Position</label>
                <input type="number" value={block.freeY ?? 0} onChange={(e) => onChange({ freeY: Number(e.target.value) })}
                  className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Width (px)</label>
                <input type="number" value={block.freeWidth ?? 200} onChange={(e) => onChange({ freeWidth: Number(e.target.value) })}
                  className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Height (px)</label>
                <input type="number" value={block.freeHeight ?? 150} onChange={(e) => onChange({ freeHeight: Number(e.target.value) })}
                  className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" />
              </div>
            </div>
          </Section>
        </>)}

        {/* ── IMAGE CAPTION ── */}
        {block.type === "image-caption" && (<>
          <Section title="Source">
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">URL</label>
              <input type="text" value={block.src ?? ""} onChange={(e) => onChange({ src: e.target.value })}
                className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs font-mono text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" placeholder="https://..." />
            </div>
            <StyleInput label="Alt Text" value={block.alt} onChange={(v) => onChange({ alt: v })} />
          </Section>
          <Section title="Caption">
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Caption Text</label>
              <input value={block.caption ?? ""} onChange={(e) => onChange({ caption: e.target.value })}
                className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" />
            </div>
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── VIDEO ── */}
        {block.type === "video" && (<>
          <Section title="Source">
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Thumbnail URL</label>
              <input type="text" value={block.src ?? ""} onChange={(e) => onChange({ src: e.target.value })}
                className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs font-mono text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" placeholder="https://..." />
            </div>
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Video Link</label>
              <input type="url" value={block.videoUrl ?? ""} onChange={(e) => onChange({ videoUrl: e.target.value })}
                className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs font-mono text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" placeholder="https://youtube.com/..." />
            </div>
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── BUTTON ── */}
        {block.type === "button" && (<>
          <Section title="Content">
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Label</label>
              <input value={block.content ?? ""} onChange={(e) => onChange({ content: e.target.value })}
                className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" />
            </div>
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">URL</label>
              <input type="url" value={block.href ?? ""} onChange={(e) => onChange({ href: e.target.value })}
                className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs font-mono text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" placeholder="https://" />
            </div>
          </Section>
          <Section title="Style">
            <ColorInput label="Button BG" value={s.background} onChange={(v) => updateStyles({ background: v })} />
            <ColorInput label="Button Text" value={s.color} onChange={(v) => updateStyles({ color: v })} />
            <ColorInput label="Wrapper BG" value={s.wrapperBackground} onChange={(v) => updateStyles({ wrapperBackground: v })} />
            <div className="grid grid-cols-2 gap-2">
              <StyleInput label="Font Size" type="number" value={s.fontSize} onChange={(v) => updateStyles({ fontSize: Number(v) })} />
              <StyleInput label="Radius (px)" type="number" value={s.borderRadius} onChange={(v) => updateStyles({ borderRadius: Number(v) })} />
            </div>
            <AlignSelect value={s.textAlign} onChange={(v) => updateStyles({ textAlign: v as any })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── DIVIDER ── */}
        {block.type === "divider" && (<>
          <Section title="Style">
            <StyleInput label="Thickness (px)" type="number" value={s.borderWidth} onChange={(v) => updateStyles({ borderWidth: Number(v) })} />
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Style</label>
              <select value={s.borderStyle ?? "solid"} onChange={(e) => updateStyles({ borderStyle: e.target.value })}
                className="px-2 py-1.5 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500">
                <option value="solid">Solid</option><option value="dashed">Dashed</option><option value="dotted">Dotted</option>
              </select>
            </div>
            <ColorInput label="Color" value={s.borderColor} onChange={(v) => updateStyles({ borderColor: v })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── SPACER ── */}
        {block.type === "spacer" && (
          <Section title="Size">
            <StyleInput label="Height (px)" type="number" value={s.height} onChange={(v) => updateStyles({ height: Number(v) })} />
          </Section>
        )}

        {/* ── HERO ── */}
        {block.type === "hero" && (<>
          <Section title="Content">
            <StyleInput label="Headline" value={block.content ?? ""} onChange={(v) => onChange({ content: v })} />
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Subtext</label>
              <textarea value={block.heroSubtext ?? ""} onChange={(e) => onChange({ heroSubtext: e.target.value })}
                className="w-full px-2 py-2 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500 resize-y min-h-[50px]" />
            </div>
            <StyleInput label="Button Label" value={block.heroButtonLabel} onChange={(v) => onChange({ heroButtonLabel: v })} />
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Button URL</label>
              <input type="url" value={block.heroButtonHref ?? ""} onChange={(e) => onChange({ heroButtonHref: e.target.value })}
                className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs font-mono text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" placeholder="https://" />
            </div>
            <ColorInput label="Button Color" value={block.heroButtonBg} onChange={(v) => onChange({ heroButtonBg: v })} />
          </Section>
          <Section title="Background">
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Image URL</label>
              <input type="text" value={block.src ?? ""} onChange={(e) => onChange({ src: e.target.value })}
                className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs font-mono text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" placeholder="https://..." />
            </div>
            <ColorInput label="Background Color" value={s.background} onChange={(v) => updateStyles({ background: v })} />
            <ColorInput label="Gradient Start" value={s.gradientStart} onChange={(v) => updateStyles({ gradientStart: v })} />
            <ColorInput label="Gradient End" value={s.gradientEnd} onChange={(v) => updateStyles({ gradientEnd: v })} />
            <ColorInput label="Text Color" value={s.color} onChange={(v) => updateStyles({ color: v })} />
            <AlignSelect value={s.textAlign} onChange={(v) => updateStyles({ textAlign: v as any })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── FEATURE ── */}
        {block.type === "feature" && (<>
          <Section title="Content">
            <StyleInput label="Icon (emoji)" value={block.featureIcon} onChange={(v) => onChange({ featureIcon: v })} />
            <StyleInput label="Heading" value={block.content ?? ""} onChange={(v) => onChange({ content: v })} />
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Body Text</label>
              <textarea value={block.heroSubtext ?? ""} onChange={(e) => onChange({ heroSubtext: e.target.value })}
                className="w-full px-2 py-2 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500 resize-y min-h-[50px]" />
            </div>
          </Section>
          <Section title="Style">
            <AlignSelect value={s.textAlign} onChange={(v) => updateStyles({ textAlign: v as any })} />
            <ColorInput label="Background" value={s.background} onChange={(v) => updateStyles({ background: v })} />
            <ColorInput label="Text Color" value={s.color} onChange={(v) => updateStyles({ color: v })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── CARD ── */}
        {block.type === "card" && (<>
          <Section title="Content">
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Image URL</label>
              <input type="text" value={block.src ?? ""} onChange={(e) => onChange({ src: e.target.value })}
                className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs font-mono text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" placeholder="https://..." />
            </div>
            <StyleInput label="Title" value={block.content ?? ""} onChange={(v) => onChange({ content: v })} />
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Body</label>
              <textarea value={block.heroSubtext ?? ""} onChange={(e) => onChange({ heroSubtext: e.target.value })}
                className="w-full px-2 py-2 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500 resize-y min-h-[50px]" />
            </div>
            <StyleInput label="Button Label" value={block.heroButtonLabel} onChange={(v) => onChange({ heroButtonLabel: v })} />
          </Section>
          <Section title="Style">
            <ColorInput label="Accent Color" value={s.accentColor} onChange={(v) => updateStyles({ accentColor: v })} />
            <StyleInput label="Border Radius" type="number" value={s.borderRadius} onChange={(v) => updateStyles({ borderRadius: Number(v) })} />
          </Section>
        </>)}

        {/* ── TESTIMONIAL ── */}
        {block.type === "testimonial" && (<>
          <Section title="Content">
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Quote</label>
              <textarea value={block.content ?? ""} onChange={(e) => onChange({ content: e.target.value })}
                className="w-full px-2 py-2 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500 resize-y min-h-[60px]" />
            </div>
            <StyleInput label="Author Name" value={block.author} onChange={(v) => onChange({ author: v })} />
            <StyleInput label="Author Role" value={block.authorRole} onChange={(v) => onChange({ authorRole: v })} />
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Avatar URL</label>
              <input type="text" value={block.avatarUrl ?? ""} onChange={(e) => onChange({ avatarUrl: e.target.value })}
                className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs font-mono text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" placeholder="https://..." />
            </div>
          </Section>
          <Section title="Style">
            <ColorInput label="Background" value={s.background} onChange={(v) => updateStyles({ background: v })} />
            <StyleInput label="Font Size" type="number" value={s.fontSize} onChange={(v) => updateStyles({ fontSize: Number(v) })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── CALLOUT ── */}
        {block.type === "callout" && (<>
          <Section title="Content">
            <StyleInput label="Icon (emoji)" value={block.calloutIcon} onChange={(v) => onChange({ calloutIcon: v })} />
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">HTML Content</label>
              <textarea value={block.content ?? ""} onChange={(e) => onChange({ content: e.target.value })}
                className="w-full px-2 py-2 border border-zinc-700 rounded text-xs font-mono text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500 resize-y min-h-[60px]" />
            </div>
          </Section>
          <Section title="Style">
            <ColorInput label="Accent Color" value={s.accentColor} onChange={(v) => updateStyles({ accentColor: v })} />
            <ColorInput label="Background" value={s.background} onChange={(v) => updateStyles({ background: v })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── STATS ── */}
        {block.type === "stats" && (<>
          <Section title="Stats">
            <div className="flex flex-col gap-2">
              {(block.stats ?? []).map((stat, i) => (
                <div key={i} className="flex gap-1.5 items-center">
                  <input value={stat.value} onChange={(e) => { const stats = [...(block.stats ?? [])]; stats[i] = { ...stats[i], value: e.target.value }; onChange({ stats }); }}
                    className="w-20 px-2 py-1 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" placeholder="10K+" />
                  <input value={stat.label} onChange={(e) => { const stats = [...(block.stats ?? [])]; stats[i] = { ...stats[i], label: e.target.value }; onChange({ stats }); }}
                    className="flex-1 px-2 py-1 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" placeholder="Label" />
                  <button onClick={() => { const stats = [...(block.stats ?? [])]; stats.splice(i, 1); onChange({ stats }); }} className="text-red-500 hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                </div>
              ))}
              <button onClick={() => onChange({ stats: [...(block.stats ?? []), { value: "0", label: "New Stat" }] })}
                className="flex items-center gap-1 text-xs text-orange-500 hover:text-orange-400">
                <Plus className="w-3 h-3" /> Add stat
              </button>
            </div>
            <ColorInput label="Accent Color" value={s.accentColor} onChange={(v) => updateStyles({ accentColor: v })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── COUPON ── */}
        {block.type === "coupon" && (<>
          <Section title="Offer">
            <StyleInput label="Discount Text" value={block.couponDiscount} onChange={(v) => onChange({ couponDiscount: v })} />
            <StyleInput label="Description" value={block.content ?? ""} onChange={(v) => onChange({ content: v })} />
            <StyleInput label="Promo Code" value={block.couponCode} onChange={(v) => onChange({ couponCode: v })} />
            <StyleInput label="Expiry" value={block.couponExpiry} onChange={(v) => onChange({ couponExpiry: v })} />
          </Section>
          <Section title="Style">
            <ColorInput label="Accent Color" value={s.accentColor} onChange={(v) => updateStyles({ accentColor: v })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── COUNTDOWN ── */}
        {block.type === "countdown" && (<>
          <Section title="Timer">
            <StyleInput label="Label" value={block.content ?? ""} onChange={(v) => onChange({ content: v })} />
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Target Date</label>
              <input type="datetime-local" value={block.countdownTarget ? new Date(block.countdownTarget).toISOString().slice(0, 16) : ""} onChange={(e) => onChange({ countdownTarget: new Date(e.target.value).toISOString() })}
                className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" />
            </div>
          </Section>
          <Section title="Style">
            <ColorInput label="Background" value={s.background} onChange={(v) => updateStyles({ background: v })} />
            <ColorInput label="Accent Color" value={s.accentColor} onChange={(v) => updateStyles({ accentColor: v })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── PROGRESS ── */}
        {block.type === "progress" && (<>
          <Section title="Progress">
            <StyleInput label="Label" value={block.progressLabel} onChange={(v) => onChange({ progressLabel: v })} />
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Value: {block.progressValue ?? 0}%</label>
              <input type="range" min={0} max={100} value={block.progressValue ?? 75} onChange={(e) => onChange({ progressValue: Number(e.target.value) })}
                className="w-full accent-orange-500" />
            </div>
            <ColorInput label="Accent Color" value={s.accentColor} onChange={(v) => updateStyles({ accentColor: v })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── TABLE ── */}
        {block.type === "table" && (<>
          <Section title="Rows">
            <div className="flex flex-col gap-2">
              {(block.tableRows ?? []).map((row, ri) => (
                <div key={ri} className="border border-zinc-700 rounded p-2 flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={row.isHeader ?? false} onChange={(e) => { const rows = [...(block.tableRows ?? [])]; rows[ri] = { ...rows[ri], isHeader: e.target.checked }; onChange({ tableRows: rows }); }} className="accent-orange-500" />
                      <span className="text-[10px] text-zinc-400">Header row</span>
                    </label>
                    <button onClick={() => { const rows = [...(block.tableRows ?? [])]; rows.splice(ri, 1); onChange({ tableRows: rows }); }} className="text-red-500 hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                  </div>
                  {row.cells.map((cell, ci) => (
                    <input key={ci} value={cell} onChange={(e) => { const rows = [...(block.tableRows ?? [])]; const cells = [...rows[ri].cells]; cells[ci] = e.target.value; rows[ri] = { ...rows[ri], cells }; onChange({ tableRows: rows }); }}
                      className="w-full px-2 py-1 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" placeholder={`Cell ${ci + 1}`} />
                  ))}
                </div>
              ))}
              <button onClick={() => { const existing = block.tableRows ?? []; const colCount = existing[0]?.cells.length ?? 3; onChange({ tableRows: [...existing, { cells: Array(colCount).fill("") }] }); }}
                className="flex items-center gap-1 text-xs text-orange-500 hover:text-orange-400">
                <Plus className="w-3 h-3" /> Add row
              </button>
            </div>
          </Section>
          <Section title="Style">
            <ColorInput label="Header Accent" value={s.accentColor} onChange={(v) => updateStyles({ accentColor: v })} />
            <StyleInput label="Font Size" type="number" value={s.fontSize} onChange={(v) => updateStyles({ fontSize: Number(v) })} />
          </Section>
        </>)}

        {/* ── HTML ── */}
        {block.type === "html" && (
          <Section title="Raw HTML">
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">HTML Code</label>
              <textarea value={block.rawHtml ?? ""} onChange={(e) => onChange({ rawHtml: e.target.value })}
                className="w-full px-2 py-2 border border-zinc-700 rounded text-xs font-mono text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500 resize-y min-h-[120px]" />
            </div>
          </Section>
        )}

        {/* ── BADGE ── */}
        {block.type === "badge" && (<>
          <Section title="Content">
            <StyleInput label="Label Text" value={block.content ?? ""} onChange={(v) => onChange({ content: v })} />
            <ColorInput label="Badge Color" value={block.badgeColor} onChange={(v) => onChange({ badgeColor: v })} />
            <AlignSelect value={s.textAlign} onChange={(v) => updateStyles({ textAlign: v as any })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── SECTION ── */}
        {block.type === "section" && (<>
          <Section title="Content">
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">HTML</label>
              <textarea value={block.content ?? ""} onChange={(e) => onChange({ content: e.target.value })}
                className="w-full px-2 py-2 border border-zinc-700 rounded text-xs font-mono text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500 resize-y min-h-[60px]" />
            </div>
          </Section>
          <Section title="Background">
            <ColorInput label="Background Color" value={s.background} onChange={(v) => updateStyles({ background: v })} />
            <ColorInput label="Gradient Start" value={s.gradientStart} onChange={(v) => updateStyles({ gradientStart: v })} />
            <ColorInput label="Gradient End" value={s.gradientEnd} onChange={(v) => updateStyles({ gradientEnd: v })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── EMAIL HEADER ── */}
        {block.type === "emailheader" && (<>
          <Section title="Content">
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Logo URL</label>
              <input type="text" value={block.logoUrl ?? ""} onChange={(e) => onChange({ logoUrl: e.target.value })}
                className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs font-mono text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" placeholder="https://..." />
            </div>
            <StyleInput label="Company Name" value={block.companyName} onChange={(v) => onChange({ companyName: v })} />
          </Section>
          <Section title="Style">
            <ColorInput label="Background" value={s.background} onChange={(v) => updateStyles({ background: v })} />
            <ColorInput label="Text Color" value={s.color} onChange={(v) => updateStyles({ color: v })} />
            <AlignSelect value={s.textAlign} onChange={(v) => updateStyles({ textAlign: v as any })} />
            <StyleInput label="Font Size" type="number" value={s.fontSize} onChange={(v) => updateStyles({ fontSize: Number(v) })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── EMAIL FOOTER ── */}
        {block.type === "emailfooter" && (<>
          <Section title="Content">
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Address</label>
              <textarea value={block.address ?? ""} onChange={(e) => onChange({ address: e.target.value })}
                className="w-full px-2 py-2 border border-zinc-700 rounded text-xs text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500 resize-y min-h-[50px]" />
            </div>
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Unsubscribe URL</label>
              <input type="url" value={block.unsubscribeUrl ?? ""} onChange={(e) => onChange({ unsubscribeUrl: e.target.value })}
                className="w-full px-2 py-1.5 border border-zinc-700 rounded text-xs font-mono text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" placeholder="https://..." />
            </div>
          </Section>
          <Section title="Style">
            <ColorInput label="Background" value={s.background} onChange={(v) => updateStyles({ background: v })} />
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

        {/* ── SOCIAL ── */}
        {block.type === "social" && (<>
          <Section title="Links">
            <div className="flex flex-col gap-3">
              {(block.socialLinks ?? []).map((link, i) => (
                <div key={i} className="border border-zinc-700 rounded p-2 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-300">{link.label}</span>
                    <button onClick={() => { const links = [...(block.socialLinks ?? [])]; links.splice(i, 1); onChange({ socialLinks: links }); }} className="text-red-500 hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                  </div>
                  <input value={link.url} onChange={(e) => { const links = [...(block.socialLinks ?? [])] as SocialLink[]; links[i] = { ...links[i], url: e.target.value }; onChange({ socialLinks: links }); }}
                    className="w-full px-2 py-1 border border-zinc-700 rounded text-xs font-mono text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" placeholder="https://..." />
                  <input value={link.icon} onChange={(e) => { const links = [...(block.socialLinks ?? [])] as SocialLink[]; links[i] = { ...links[i], icon: e.target.value }; onChange({ socialLinks: links }); }}
                    className="w-full px-2 py-1 border border-zinc-700 rounded text-xs font-mono text-zinc-200 bg-zinc-800 focus:outline-none focus:border-orange-500" placeholder="Icon URL" />
                </div>
              ))}
              <button onClick={() => { const links = [...(block.socialLinks ?? []), { label: "New", url: "https://", icon: "" }]; onChange({ socialLinks: links }); }}
                className="flex items-center gap-1 text-xs text-orange-500 hover:text-orange-400">
                <Plus className="w-3 h-3" /> Add Link
              </button>
            </div>
          </Section>
          <Section title="Spacing"><PaddingInputs styles={s} onChange={(ns) => onChange({ styles: ns })} /></Section>
        </>)}

      </div>
    </aside>
  );
}
