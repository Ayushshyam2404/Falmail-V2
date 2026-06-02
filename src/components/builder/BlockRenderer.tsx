"use client";

import type { EmailBlock } from "@/types";

interface ColStyles {
  colWidths?: string[];
  [key: string]: unknown;
}

interface BlockRendererProps {
  block: EmailBlock;
  preview?: boolean;
}

export function BlockRenderer({ block, preview }: BlockRendererProps) {
  const s = block.styles ?? {};
  const pad = `${s.paddingTop ?? 0}px ${s.paddingRight ?? 0}px ${s.paddingBottom ?? 0}px ${s.paddingLeft ?? 0}px`;

  switch (block.type) {
    // ─── TEXT ─────────────────────────────────────────────────────────────────
    case "text":
      return (
        <div
          style={{
            padding: pad,
            fontSize: s.fontSize,
            color: s.color,
            background: s.background,
            textAlign: s.textAlign,
            lineHeight: s.lineHeight,
            fontWeight: s.fontWeight,
          }}
          dangerouslySetInnerHTML={{ __html: block.content ?? "" }}
        />
      );

    // ─── HEADING ──────────────────────────────────────────────────────────────
    case "heading": {
      const Tag = (`h${block.level ?? 2}`) as "h1" | "h2" | "h3" | "h4";
      const defaultSize = { 1: 36, 2: 28, 3: 22, 4: 18 }[block.level ?? 2];
      return (
        <Tag
          style={{
            padding: pad,
            fontSize: s.fontSize ?? defaultSize,
            color: s.color ?? "#111",
            background: s.background,
            textAlign: s.textAlign ?? "left",
            fontWeight: s.fontWeight ?? 700,
            lineHeight: s.lineHeight ?? 1.2,
            margin: 0,
          }}
        >
          {block.content ?? "Your Heading"}
        </Tag>
      );
    }

    // ─── QUOTE ────────────────────────────────────────────────────────────────
    case "quote":
      return (
        <blockquote
          style={{
            padding: `${s.paddingTop ?? 16}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 16}px ${s.paddingLeft ?? 24}px`,
            borderLeft: `4px solid ${s.accentColor ?? "#f97316"}`,
            background: s.background ?? "#fafafa",
            margin: 0,
            fontStyle: "italic",
            fontSize: s.fontSize ?? 18,
            color: s.color ?? "#333",
            lineHeight: s.lineHeight ?? 1.6,
          }}
        >
          {block.content ?? "Your quote text goes here..."}
        </blockquote>
      );

    // ─── LIST ─────────────────────────────────────────────────────────────────
    case "list": {
      const items = block.items ?? ["Item one", "Item two", "Item three"];
      const isCheck = block.listType === "check";
      const isOrdered = block.listType === "numbered";
      if (isCheck) {
        return (
          <div style={{ padding: pad, background: s.background }}>
            {items.map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 6, fontSize: s.fontSize ?? 15, color: s.color ?? "#333" }}>
                <span style={{ color: s.accentColor ?? "#22c55e", fontWeight: 700, marginTop: 2, flexShrink: 0 }}>✓</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        );
      }
      const ListTag = isOrdered ? "ol" : "ul";
      return (
        <ListTag style={{ padding: `${s.paddingTop ?? 8}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 8}px ${Math.max((s.paddingLeft ?? 24) + 20, 44)}px`, background: s.background, margin: 0, fontSize: s.fontSize ?? 15, color: s.color ?? "#333", lineHeight: 1.7 }}>
          {items.map((item, i) => <li key={i}>{item}</li>)}
        </ListTag>
      );
    }

    // ─── IMAGE ────────────────────────────────────────────────────────────────
    case "image":
      return (
        <div style={{ padding: pad, textAlign: s.textAlign ?? "center", background: s.background }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={block.src ?? ""} alt={block.alt ?? ""} style={{ maxWidth: "100%", display: "inline-block" }} draggable={false} />
        </div>
      );

    // ─── IMAGE + CAPTION ──────────────────────────────────────────────────────
    case "image-caption":
      return (
        <div style={{ padding: pad, background: s.background }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={block.src ?? ""} alt={block.alt ?? ""} style={{ width: "100%", display: "block" }} draggable={false} />
          {block.caption && (
            <p style={{ margin: "8px 0 0", fontSize: 13, color: "#666", textAlign: "center", fontStyle: "italic" }}>
              {block.caption}
            </p>
          )}
        </div>
      );

    // ─── VIDEO ────────────────────────────────────────────────────────────────
    case "video":
      return (
        <div style={{ padding: pad, background: s.background, textAlign: "center" }}>
          <div style={{ position: "relative", display: "inline-block", width: "100%", maxWidth: 560 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={block.src ?? "https://placehold.co/560x315/1a1a1a/666?text=Video+Thumbnail"}
              alt={block.alt ?? "Video"}
              style={{ width: "100%", display: "block", borderRadius: s.borderRadius ?? 4 }}
              draggable={false}
            />
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: preview ? "auto" : "none" }}>
              <div style={{ width: 64, height: 64, background: "rgba(0,0,0,0.7)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: 0, height: 0, borderTop: "14px solid transparent", borderBottom: "14px solid transparent", borderLeft: "24px solid white", marginLeft: 6 }} />
              </div>
            </div>
          </div>
        </div>
      );

    // ─── BUTTON ───────────────────────────────────────────────────────────────
    case "button":
      return (
        <div style={{ padding: "16px 24px", textAlign: s.textAlign ?? "center", background: s.wrapperBackground ?? "transparent" }}>
          <span
            style={{
              display: "inline-block",
              padding: `${s.paddingTop ?? 14}px ${s.paddingRight ?? 28}px ${s.paddingBottom ?? 14}px ${s.paddingLeft ?? 28}px`,
              background: s.background ?? "#f97316",
              color: s.color ?? "#fff",
              fontSize: s.fontSize ?? 16,
              fontWeight: s.fontWeight ?? 700,
              textDecoration: "none",
              border: s.border ?? "none",
              borderRadius: s.borderRadius ?? 6,
              cursor: preview ? "pointer" : "default",
            }}
          >
            {block.content ?? "Click Here"}
          </span>
        </div>
      );

    // ─── BUTTON GROUP ─────────────────────────────────────────────────────────
    case "button-group": {
      const btns = block.buttons ?? [
        { label: "Primary", href: "#", background: "#f97316", color: "#fff", borderRadius: 6 },
        { label: "Secondary", href: "#", background: "transparent", color: "#f97316", border: "2px solid #f97316", borderRadius: 6 },
      ];
      return (
        <div style={{ padding: pad, textAlign: s.textAlign ?? "center", background: s.background }}>
          <div style={{ display: "inline-flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
            {btns.map((btn, i) => (
              <span key={i} style={{ display: "inline-block", padding: "12px 24px", background: btn.background ?? "#f97316", color: btn.color ?? "#fff", fontSize: s.fontSize ?? 15, fontWeight: 700, borderRadius: btn.borderRadius ?? 6, border: btn.border ?? "none", cursor: "default" }}>
                {btn.label}
              </span>
            ))}
          </div>
        </div>
      );
    }

    // ─── DIVIDER ──────────────────────────────────────────────────────────────
    case "divider":
      return (
        <div style={{ padding: pad, background: s.background ?? "transparent" }}>
          <hr style={{ border: "none", borderTop: `${s.borderWidth ?? 1}px ${s.borderStyle ?? "solid"} ${s.borderColor ?? "#e0e0e0"}`, margin: 0 }} />
        </div>
      );

    // ─── SPACER ───────────────────────────────────────────────────────────────
    case "spacer":
      return <div style={{ height: s.height ?? 24, background: "transparent" }} />;

    // ─── 2-COLUMN LAYOUT ──────────────────────────────────────────────────────
    case "columns": {
      const cols = block.columns ?? [[], []];
      const colWidths = (block.styles as ColStyles)?.colWidths ?? ["50%", "50%"];
      return (
        <div style={{ display: "flex", width: "100%", background: s.background }}>
          {cols.map((colBlocks, i) => (
            <div key={i} style={{ width: colWidths[i] ?? `${Math.floor(100 / cols.length)}%`, flexShrink: 0, verticalAlign: "top" }}>
              {colBlocks.map((b) => <BlockRenderer key={b.id} block={b} />)}
              {colBlocks.length === 0 && (
                <div style={{ padding: 16, color: "#aaa", fontSize: 12, textAlign: "center", border: "1px dashed #ccc", margin: 4 }}>
                  Col {i + 1}
                </div>
              )}
            </div>
          ))}
        </div>
      );
    }

    // ─── 3-COLUMN ─────────────────────────────────────────────────────────────
    case "columns3": {
      const cols = block.columns ?? [[], [], []];
      return (
        <div style={{ display: "flex", width: "100%", background: s.background }}>
          {cols.map((colBlocks, i) => (
            <div key={i} style={{ width: "33.33%", flexShrink: 0 }}>
              {colBlocks.map((b) => <BlockRenderer key={b.id} block={b} />)}
              {colBlocks.length === 0 && (
                <div style={{ padding: 12, color: "#aaa", fontSize: 11, textAlign: "center", border: "1px dashed #ccc", margin: 4 }}>
                  Col {i + 1}
                </div>
              )}
            </div>
          ))}
        </div>
      );
    }

    // ─── 4-COLUMN ─────────────────────────────────────────────────────────────
    case "columns4": {
      const cols = block.columns ?? [[], [], [], []];
      return (
        <div style={{ display: "flex", width: "100%", background: s.background }}>
          {cols.map((colBlocks, i) => (
            <div key={i} style={{ width: "25%", flexShrink: 0 }}>
              {colBlocks.map((b) => <BlockRenderer key={b.id} block={b} />)}
              {colBlocks.length === 0 && (
                <div style={{ padding: 8, color: "#aaa", fontSize: 10, textAlign: "center", border: "1px dashed #ccc", margin: 2 }}>
                  {i + 1}
                </div>
              )}
            </div>
          ))}
        </div>
      );
    }

    // ─── SECTION (wrapper) ────────────────────────────────────────────────────
    case "section":
      return (
        <div
          style={{
            padding: pad,
            background: s.gradientStart && s.gradientEnd
              ? `linear-gradient(${s.gradientDir ?? "to right"}, ${s.gradientStart}, ${s.gradientEnd})`
              : s.background ?? "#f8f8f8",
          }}
        >
          {block.content && (
            <div style={{ textAlign: s.textAlign ?? "center", fontSize: s.fontSize ?? 14, color: s.color ?? "#333" }}
              dangerouslySetInnerHTML={{ __html: block.content }} />
          )}
          {(!block.content) && (
            <div style={{ textAlign: "center", color: "#aaa", fontSize: 12, padding: 8 }}>Section — drag blocks here</div>
          )}
        </div>
      );

    // ─── SOCIAL ───────────────────────────────────────────────────────────────
    case "social": {
      const links = block.socialLinks ?? [];
      return (
        <div style={{ padding: pad, textAlign: s.textAlign ?? "center", background: s.background }}>
          {links.map((l, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={l.icon} alt={l.label} style={{ display: "inline-block", width: 32, height: 32, margin: "0 6px", borderRadius: 4 }} draggable={false} />
          ))}
        </div>
      );
    }

    // ─── HERO ─────────────────────────────────────────────────────────────────
    case "hero":
      return (
        <div
          style={{
            position: "relative",
            padding: `${s.paddingTop ?? 48}px ${s.paddingRight ?? 32}px ${s.paddingBottom ?? 48}px ${s.paddingLeft ?? 32}px`,
            background: s.gradientStart && s.gradientEnd
              ? `linear-gradient(${s.gradientDir ?? "135deg"}, ${s.gradientStart}, ${s.gradientEnd})`
              : s.background ?? "#1a1a1a",
            textAlign: s.textAlign ?? "center",
            backgroundImage: block.src ? `url(${block.src})` : undefined,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {block.src && <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)" }} />}
          <div style={{ position: "relative" }}>
            <h1 style={{ margin: "0 0 12px", fontSize: s.fontSize ?? 36, fontWeight: 800, color: s.color ?? "#fff", lineHeight: 1.2 }}>
              {block.content ?? "Your Amazing Headline"}
            </h1>
            {block.heroSubtext && (
              <p style={{ margin: "0 0 24px", fontSize: 17, color: "rgba(255,255,255,0.85)", lineHeight: 1.5 }}>{block.heroSubtext}</p>
            )}
            {block.heroButtonLabel && (
              <span style={{ display: "inline-block", padding: "14px 32px", background: block.heroButtonBg ?? "#f97316", color: "#fff", fontSize: 16, fontWeight: 700, borderRadius: 6, cursor: "default" }}>
                {block.heroButtonLabel}
              </span>
            )}
          </div>
        </div>
      );

    // ─── FEATURE ──────────────────────────────────────────────────────────────
    case "feature":
      return (
        <div style={{ padding: pad, background: s.background ?? "#fff", textAlign: s.textAlign ?? "center" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>{block.featureIcon ?? "⚡"}</div>
          <h3 style={{ margin: "0 0 8px", fontSize: s.fontSize ?? 20, fontWeight: 700, color: s.color ?? "#111" }}>
            {block.content ?? "Feature Title"}
          </h3>
          <p style={{ margin: 0, fontSize: 14, color: "#666", lineHeight: 1.5 }}>{block.heroSubtext ?? "Describe this feature in a brief sentence or two."}</p>
        </div>
      );

    // ─── CARD ─────────────────────────────────────────────────────────────────
    case "card":
      return (
        <div style={{ margin: pad, border: "1px solid #e5e7eb", borderRadius: s.borderRadius ?? 8, overflow: "hidden", background: s.background ?? "#fff" }}>
          {block.src && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={block.src} alt={block.alt ?? ""} style={{ width: "100%", display: "block", height: 180, objectFit: "cover" }} draggable={false} />
          )}
          <div style={{ padding: "20px 24px" }}>
            <h3 style={{ margin: "0 0 8px", fontSize: 20, fontWeight: 700, color: "#111" }}>{block.content ?? "Card Title"}</h3>
            <p style={{ margin: 0, fontSize: 14, color: "#555", lineHeight: 1.6 }}>{block.heroSubtext ?? "Card description text goes here. Keep it concise and compelling."}</p>
            {block.heroButtonLabel && (
              <div style={{ marginTop: 16 }}>
                <span style={{ display: "inline-block", padding: "10px 20px", background: s.accentColor ?? "#f97316", color: "#fff", fontSize: 14, fontWeight: 700, borderRadius: 6, cursor: "default" }}>
                  {block.heroButtonLabel}
                </span>
              </div>
            )}
          </div>
        </div>
      );

    // ─── TESTIMONIAL ──────────────────────────────────────────────────────────
    case "testimonial":
      return (
        <div style={{ padding: pad, background: s.background ?? "#f9fafb", textAlign: "center" }}>
          {block.avatarUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={block.avatarUrl} alt={block.author ?? ""} style={{ width: 64, height: 64, borderRadius: "50%", margin: "0 auto 16px", display: "block", objectFit: "cover" }} draggable={false} />
          )}
          <p style={{ margin: "0 0 16px", fontSize: s.fontSize ?? 18, fontStyle: "italic", color: s.color ?? "#333", lineHeight: 1.6 }}>
            &ldquo;{block.content ?? "This product completely changed how we work. Absolutely amazing!"}&rdquo;
          </p>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#111" }}>{block.author ?? "Jane Smith"}</p>
          {block.authorRole && <p style={{ margin: "4px 0 0", fontSize: 12, color: "#888" }}>{block.authorRole}</p>}
        </div>
      );

    // ─── CALLOUT ──────────────────────────────────────────────────────────────
    case "callout":
      return (
        <div style={{
          padding: pad,
          background: s.background ?? "#fff7ed",
          borderLeft: `4px solid ${s.accentColor ?? "#f97316"}`,
          borderRadius: `0 ${s.borderRadius ?? 4}px ${s.borderRadius ?? 4}px 0`,
        }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
            {block.calloutIcon && <span style={{ fontSize: 20, flexShrink: 0 }}>{block.calloutIcon}</span>}
            <div style={{ fontSize: s.fontSize ?? 15, color: s.color ?? "#333", lineHeight: 1.5 }}
              dangerouslySetInnerHTML={{ __html: block.content ?? "<p><strong>Note:</strong> This is an important callout message.</p>" }} />
          </div>
        </div>
      );

    // ─── STATS ────────────────────────────────────────────────────────────────
    case "stats": {
      const stats = block.stats ?? [{ value: "10K+", label: "Customers" }, { value: "99%", label: "Satisfaction" }, { value: "24/7", label: "Support" }];
      return (
        <div style={{ padding: pad, background: s.background ?? "#fff", display: "flex", justifyContent: "center", gap: 0 }}>
          {stats.map((stat, i) => (
            <div key={i} style={{ flex: 1, textAlign: "center", padding: "16px 12px", borderRight: i < stats.length - 1 ? "1px solid #e5e7eb" : "none" }}>
              <p style={{ margin: "0 0 4px", fontSize: 32, fontWeight: 800, color: s.accentColor ?? "#f97316", lineHeight: 1 }}>{stat.value}</p>
              <p style={{ margin: 0, fontSize: 12, color: "#666", textTransform: "uppercase", letterSpacing: "0.05em" }}>{stat.label}</p>
            </div>
          ))}
        </div>
      );
    }

    // ─── COUPON ───────────────────────────────────────────────────────────────
    case "coupon":
      return (
        <div style={{ padding: pad, background: s.background ?? "#fff" }}>
          <div style={{ border: `2px dashed ${s.accentColor ?? "#f97316"}`, borderRadius: 8, padding: "24px 32px", textAlign: "center" }}>
            {block.couponDiscount && (
              <p style={{ margin: "0 0 8px", fontSize: 42, fontWeight: 800, color: s.accentColor ?? "#f97316", lineHeight: 1 }}>{block.couponDiscount}</p>
            )}
            <p style={{ margin: "0 0 16px", fontSize: s.fontSize ?? 16, color: s.color ?? "#333" }}>{block.content ?? "Use this exclusive offer"}</p>
            {block.couponCode && (
              <div style={{ display: "inline-block", padding: "10px 24px", background: "#1a1a1a", color: "#fff", fontFamily: "monospace", fontSize: 20, fontWeight: 700, letterSpacing: "0.15em", borderRadius: 4 }}>
                {block.couponCode}
              </div>
            )}
            {block.couponExpiry && (
              <p style={{ margin: "12px 0 0", fontSize: 12, color: "#999" }}>Expires: {block.couponExpiry}</p>
            )}
          </div>
        </div>
      );

    // ─── COUNTDOWN ────────────────────────────────────────────────────────────
    case "countdown": {
      const target = block.countdownTarget ? new Date(block.countdownTarget) : new Date(Date.now() + 7 * 86400000);
      const now = new Date();
      const diff = Math.max(0, target.getTime() - now.getTime());
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      const units = [["Days", days], ["Hours", hours], ["Mins", mins], ["Secs", secs]];
      return (
        <div style={{ padding: pad, background: s.background ?? "#1a1a1a", textAlign: "center" }}>
          {block.content && <p style={{ margin: "0 0 16px", fontSize: 16, color: "#ccc" }}>{block.content}</p>}
          <div style={{ display: "inline-flex", gap: 12 }}>
            {units.map(([label, val], i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div style={{ width: 70, height: 70, background: s.accentColor ?? "#f97316", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, color: "#fff" }}>{val}</div>
                <p style={{ margin: "6px 0 0", fontSize: 11, color: "#888", textTransform: "uppercase" }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // ─── PROGRESS ─────────────────────────────────────────────────────────────
    case "progress": {
      const pct = Math.min(100, Math.max(0, block.progressValue ?? 75));
      return (
        <div style={{ padding: pad, background: s.background ?? "#fff" }}>
          {block.progressLabel && (
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 13, color: s.color ?? "#333" }}>{block.progressLabel}</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: s.accentColor ?? "#f97316" }}>{pct}%</span>
            </div>
          )}
          <div style={{ background: "#e5e7eb", borderRadius: 100, height: 12, overflow: "hidden" }}>
            <div style={{ width: `${pct}%`, height: "100%", background: s.accentColor ?? "#f97316", borderRadius: 100 }} />
          </div>
        </div>
      );
    }

    // ─── TABLE ────────────────────────────────────────────────────────────────
    case "table": {
      const rows = block.tableRows ?? [
        { cells: ["Header 1", "Header 2", "Header 3"], isHeader: true },
        { cells: ["Row 1, Col 1", "Row 1, Col 2", "Row 1, Col 3"] },
        { cells: ["Row 2, Col 1", "Row 2, Col 2", "Row 2, Col 3"] },
      ];
      return (
        <div style={{ padding: pad, background: s.background ?? "#fff", overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: s.fontSize ?? 14 }}>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri}>
                  {row.cells.map((cell, ci) =>
                    row.isHeader ? (
                      <th key={ci} style={{ padding: "10px 14px", background: s.accentColor ?? "#1a1a1a", color: "#fff", textAlign: "left", fontSize: 13, fontWeight: 600 }}>{cell}</th>
                    ) : (
                      <td key={ci} style={{ padding: "10px 14px", borderBottom: "1px solid #e5e7eb", color: s.color ?? "#333" }}>{cell}</td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // ─── HTML ─────────────────────────────────────────────────────────────────
    case "html":
      return (
        <div dangerouslySetInnerHTML={{ __html: block.rawHtml ?? "<!-- HTML Block -->" }} />
      );

    // ─── BADGE ────────────────────────────────────────────────────────────────
    case "badge":
      return (
        <div style={{ padding: pad, textAlign: s.textAlign ?? "center", background: s.background }}>
          <span style={{ display: "inline-block", padding: "6px 16px", background: block.badgeColor ?? "#f97316", color: "#fff", fontSize: s.fontSize ?? 13, fontWeight: 700, borderRadius: 100, letterSpacing: "0.03em" }}>
            {block.content ?? "NEW"}
          </span>
        </div>
      );

    // ─── EMAIL HEADER ─────────────────────────────────────────────────────────
    case "emailheader":
      return (
        <div style={{ padding: pad, background: s.background ?? "#1a1a1a", textAlign: s.textAlign ?? "center" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: s.textAlign === "left" ? "flex-start" : "center", gap: 12 }}>
            {block.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={block.logoUrl} alt={block.companyName ?? ""} style={{ height: 40, width: "auto" }} draggable={false} />
            ) : (
              <div style={{ width: 40, height: 40, background: "#f97316", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>✉</div>
            )}
            <span style={{ fontSize: s.fontSize ?? 22, fontWeight: 800, color: s.color ?? "#fff" }}>{block.companyName ?? "Company"}</span>
          </div>
        </div>
      );

    // ─── EMAIL FOOTER ─────────────────────────────────────────────────────────
    case "emailfooter":
      return (
        <div style={{ padding: pad, background: s.background ?? "#f4f4f4", textAlign: "center", borderTop: "1px solid #e0e0e0" }}>
          <p style={{ margin: "0 0 8px", fontSize: 12, color: "#888", lineHeight: 1.5 }}>{block.address ?? "123 Main St, City, State 12345"}</p>
          <p style={{ margin: 0, fontSize: 12, color: "#888" }}>
            <a href={block.unsubscribeUrl ?? "#"} style={{ color: "#f97316", textDecoration: "underline" }}>Unsubscribe</a>
            {" · "}
            <a href="#" style={{ color: "#888" }}>View in browser</a>
          </p>
        </div>
      );

    default:
      return <div style={{ padding: "8px", color: "#aaa", fontSize: 12 }}>Unknown block: {block.type}</div>;
  }
}
