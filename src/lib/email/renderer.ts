import type { EmailBlock } from "@/types";

export function renderBlocksToHtml(
  blocks: EmailBlock[],
  subject?: string
): string {
  const bodyContent = blocks.map(renderBlock).join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>${subject ?? "Email"}</title>
  <!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0; font-family: Arial, Helvetica, sans-serif; background: #f4f4f4; }
    .email-wrapper { width: 100%; background: #f4f4f4; padding: 20px 0; }
    .email-container { max-width: 600px; margin: 0 auto; background: #ffffff; position: relative; }
    img { max-width: 100%; height: auto; display: block; }
    a { color: inherit; }
    @media (max-width: 600px) {
      .email-container { width: 100% !important; }
      .col-2 { display: block !important; width: 100% !important; }
    }
  </style>
</head>
<body>
  <table width="100%" border="0" cellpadding="0" cellspacing="0" class="email-wrapper" style="background: #f4f4f4; padding: 20px 0;">
    <tr>
      <td align="center" valign="top">
        <table width="600" border="0" cellpadding="0" cellspacing="0" class="email-container" style="background: #ffffff; position: relative; margin: 0 auto;">
          <tr>
            <td align="left" valign="top" style="position: relative;">
              ${bodyContent}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function renderBlock(block: EmailBlock): string {
  let innerHtml = "";
  switch (block.type) {
    case "text":
      innerHtml = renderText(block); break;
    case "heading":
      innerHtml = renderHeading(block); break;
    case "quote":
      innerHtml = renderQuote(block); break;
    case "list":
      innerHtml = renderList(block); break;
    case "image":
    case "free-image":
      innerHtml = renderImage(block); break;
    case "image-caption":
      innerHtml = renderImageCaption(block); break;
    case "video":
      innerHtml = renderVideo(block); break;
    case "button":
      innerHtml = renderButton(block); break;
    case "button-group":
      innerHtml = renderButtonGroup(block); break;
    case "divider":
      innerHtml = renderDivider(block); break;
    case "spacer":
      innerHtml = renderSpacer(block); break;
    case "columns":
      innerHtml = renderColumns(block); break;
    case "columns3":
      innerHtml = renderColumnsN(block, 3); break;
    case "columns4":
      innerHtml = renderColumnsN(block, 4); break;
    case "section":
      innerHtml = renderSection(block); break;
    case "social":
      innerHtml = renderSocial(block); break;
    case "hero":
      innerHtml = renderHero(block); break;
    case "feature":
      innerHtml = renderFeature(block); break;
    case "card":
      innerHtml = renderCard(block); break;
    case "testimonial":
      innerHtml = renderTestimonial(block); break;
    case "callout":
      innerHtml = renderCallout(block); break;
    case "stats":
      innerHtml = renderStats(block); break;
    case "coupon":
      innerHtml = renderCoupon(block); break;
    case "countdown":
      innerHtml = renderCountdown(block); break;
    case "progress":
      innerHtml = renderProgress(block); break;
    case "table":
      innerHtml = renderTable(block); break;
    case "html":
      innerHtml = block.rawHtml ?? ""; break;
    case "badge":
      innerHtml = renderBadge(block); break;
    case "emailheader":
      innerHtml = renderEmailHeader(block); break;
    case "emailfooter":
      innerHtml = renderEmailFooter(block); break;
    default:
      innerHtml = ""; break;
  }

  if (block.freeX !== undefined && block.freeY !== undefined) {
    return `<div style="position:absolute; left:${block.freeX}px; top:${block.freeY}px; width:${block.freeWidth ?? 200}px; height:${block.freeHeight ?? 150}px; transform:rotate(${block.freeRotation ?? 0}deg); opacity:${block.freeOpacity ?? 1}; z-index: 40; pointer-events: none;">
      ${innerHtml}
    </div>`;
  }
  return innerHtml;
}

function renderText(block: EmailBlock): string {
  const s = block.styles ?? {};
  const style = [
    `padding: ${s.paddingTop ?? 16}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 16}px ${s.paddingLeft ?? 24}px`,
    `font-size: ${s.fontSize ?? 16}px`,
    `color: ${s.color ?? "#1a1a1a"}`,
    `background: ${s.background ?? "transparent"}`,
    `text-align: ${s.textAlign ?? "left"}`,
    `line-height: ${s.lineHeight ?? 1.6}`,
    s.fontWeight ? `font-weight: ${s.fontWeight}` : "",
  ]
    .filter(Boolean)
    .join("; ");

  return `<div style="${style}">${block.content ?? ""}</div>`;
}

function renderImage(block: EmailBlock): string {
  const s = block.styles ?? {};
  const align = s.textAlign ?? "center";
  const w = block.type === "free-image" ? (block.freeWidth ?? 200) : (block.width ?? 600);
  return `<div style="padding: ${s.paddingTop ?? 0}px ${s.paddingRight ?? 0}px ${s.paddingBottom ?? 0}px ${s.paddingLeft ?? 0}px; text-align: ${align}; background: ${s.background ?? "transparent"};">
    <img src="${block.src ?? ""}" alt="${block.alt ?? ""}" width="${w}" style="max-width:100%; height:auto;" />
  </div>`;
}

function renderButton(block: EmailBlock): string {
  const s = block.styles ?? {};
  const btnStyle = [
    `display: inline-block`,
    `padding: ${s.paddingTop ?? 14}px ${s.paddingRight ?? 28}px ${s.paddingBottom ?? 14}px ${s.paddingLeft ?? 28}px`,
    `background: ${s.background ?? "#000000"}`,
    `color: ${s.color ?? "#ffffff"}`,
    `font-size: ${s.fontSize ?? 16}px`,
    `font-weight: ${s.fontWeight ?? 700}`,
    `text-decoration: none`,
    `border-radius: ${s.borderRadius ?? 0}px`,
    `border: ${s.border ?? "2px solid #000000"}`,
  ]
    .filter(Boolean)
    .join("; ");

  const wrapperStyle = `padding: 16px 24px; text-align: ${s.textAlign ?? "center"}; background: ${s.wrapperBackground ?? "transparent"};`;

  return `<div style="${wrapperStyle}">
    <a href="${block.href ?? "#"}" target="_blank" style="${btnStyle}">${block.content ?? "Click Here"}</a>
  </div>`;
}

function renderDivider(block: EmailBlock): string {
  const s = block.styles ?? {};
  return `<div style="padding: ${s.paddingTop ?? 8}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 8}px ${s.paddingLeft ?? 24}px; background: ${s.background ?? "transparent"};">
    <hr style="border: none; border-top: ${s.borderWidth ?? 1}px ${s.borderStyle ?? "solid"} ${s.borderColor ?? "#e0e0e0"}; margin: 0;" />
  </div>`;
}

function renderSpacer(block: EmailBlock): string {
  const height = block.styles?.height ?? 24;
  return `<div style="height: ${height}px; line-height: ${height}px;">&nbsp;</div>`;
}

function renderColumns(block: EmailBlock): string {
  const cols = block.columns ?? [[], []];
  const colWidth = Math.floor(100 / cols.length);
  const columnsHtml = cols
    .map(
      (colBlocks) =>
        `<td class="col-2" style="width:${colWidth}%; vertical-align:top; padding: 0;">${colBlocks.map(renderBlock).join("")}</td>`
    )
    .join("");
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed;">
    <tr>${columnsHtml}</tr>
  </table>`;
}

function renderColumnsN(block: EmailBlock, n: number): string {
  const cols = block.columns ?? Array.from({ length: n }, () => []);
  const colWidth = Math.floor(100 / n);
  const columnsHtml = cols
    .slice(0, n)
    .map(
      (colBlocks) =>
        `<td style="width:${colWidth}%; vertical-align:top; padding: 0;">${colBlocks.map(renderBlock).join("")}</td>`
    )
    .join("");
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed;">
    <tr>${columnsHtml}</tr>
  </table>`;
}

function renderSocial(block: EmailBlock): string {
  const links = block.socialLinks ?? [];
  const s = block.styles ?? {};
  const icons = links
    .map(
      (l) =>
        `<a href="${l.url}" target="_blank" style="display:inline-block;margin:0 6px;">
          <img src="${l.icon}" alt="${l.label}" width="32" height="32" style="border-radius:4px;" />
        </a>`
    )
    .join("");
  return `<div style="padding: ${s.paddingTop ?? 16}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 16}px ${s.paddingLeft ?? 24}px; text-align: ${s.textAlign ?? "center"}; background: ${s.background ?? "transparent"};">
    ${icons}
  </div>`;
}

function renderHeading(block: EmailBlock): string {
  const s = block.styles ?? {};
  const level = block.level ?? 2;
  const defaultSizes: Record<number, number> = { 1: 36, 2: 28, 3: 22, 4: 18 };
  const fontSize = s.fontSize ?? defaultSizes[level] ?? 24;
  return `<h${level} style="margin:0;padding:${s.paddingTop ?? 12}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 12}px ${s.paddingLeft ?? 24}px;font-size:${fontSize}px;font-weight:${s.fontWeight ?? 700};color:${s.color ?? "#111111"};line-height:${s.lineHeight ?? 1.2};text-align:${s.textAlign ?? "left"};background:${s.background ?? "transparent"};">${block.content ?? "Heading"}</h${level}>`;
}

function renderQuote(block: EmailBlock): string {
  const s = block.styles ?? {};
  return `<blockquote style="margin:0;padding:${s.paddingTop ?? 16}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 16}px ${s.paddingLeft ?? 24}px;border-left:4px solid ${s.accentColor ?? "#f97316"};background:${s.background ?? "#fafafa"};font-style:italic;font-size:${s.fontSize ?? 18}px;color:${s.color ?? "#333"};line-height:${s.lineHeight ?? 1.6};">${block.content ?? ""}</blockquote>`;
}

function renderList(block: EmailBlock): string {
  const s = block.styles ?? {};
  const items = block.items ?? [];
  const pad = `${s.paddingTop ?? 8}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 8}px ${s.paddingLeft ?? 24}px`;
  if (block.listType === "check") {
    const rows = items.map(i => `<tr><td style="padding:3px 0;font-size:${s.fontSize ?? 15}px;color:${s.color ?? "#333"}"><span style="color:${s.accentColor ?? "#22c55e"};font-weight:700;margin-right:8px;">&#10003;</span>${i}</td></tr>`).join("");
    return `<table cellpadding="0" cellspacing="0" border="0" style="padding:${pad};background:${s.background ?? "transparent"};"><tbody>${rows}</tbody></table>`;
  }
  const tag = block.listType === "numbered" ? "ol" : "ul";
  const rows = items.map(i => `<li style="padding:2px 0;font-size:${s.fontSize ?? 15}px;color:${s.color ?? "#333"};line-height:1.7;">${i}</li>`).join("");
  return `<${tag} style="margin:0;padding:${pad};background:${s.background ?? "transparent"};">${rows}</${tag}>`;
}

function renderImageCaption(block: EmailBlock): string {
  const s = block.styles ?? {};
  const captionHtml = block.caption ? `<p style="margin:8px 0 0;font-size:13px;color:#666;text-align:center;font-style:italic;">${block.caption}</p>` : "";
  return `<div style="padding:${s.paddingTop ?? 0}px ${s.paddingRight ?? 0}px ${s.paddingBottom ?? 0}px ${s.paddingLeft ?? 0}px;background:${s.background ?? "transparent"};">
    <img src="${block.src ?? ""}" alt="${block.alt ?? ""}" width="600" style="max-width:100%;height:auto;display:block;" />
    ${captionHtml}
  </div>`;
}

function renderVideo(block: EmailBlock): string {
  const s = block.styles ?? {};
  const thumb = block.src ?? "https://placehold.co/600x338/1a1a1a/666?text=Video";
  const href = block.videoUrl ?? block.href ?? "#";
  return `<div style="padding:${s.paddingTop ?? 0}px ${s.paddingRight ?? 0}px ${s.paddingBottom ?? 0}px ${s.paddingLeft ?? 0}px;text-align:center;background:${s.background ?? "transparent"};">
    <a href="${href}" target="_blank" style="display:inline-block;position:relative;">
      <img src="${thumb}" alt="${block.alt ?? "Watch video"}" width="600" style="max-width:100%;height:auto;display:block;border-radius:${s.borderRadius ?? 4}px;" />
    </a>
  </div>`;
}

function renderButtonGroup(block: EmailBlock): string {
  const s = block.styles ?? {};
  const btns = block.buttons ?? [
    { label: "Primary", href: "#", background: "#f97316", color: "#fff", borderRadius: 6 },
    { label: "Secondary", href: "#", background: "transparent", color: "#f97316", border: "2px solid #f97316", borderRadius: 6 },
  ];
  const btnHtml = btns.map(b =>
    `<a href="${b.href ?? "#"}" target="_blank" style="display:inline-block;padding:12px 24px;background:${b.background ?? "#f97316"};color:${b.color ?? "#fff"};font-size:${s.fontSize ?? 15}px;font-weight:700;text-decoration:none;border-radius:${b.borderRadius ?? 6}px;border:${b.border ?? "none"};margin:4px;">${b.label}</a>`
  ).join("");
  return `<div style="padding:${s.paddingTop ?? 16}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 16}px ${s.paddingLeft ?? 24}px;text-align:${s.textAlign ?? "center"};background:${s.background ?? "transparent"};">${btnHtml}</div>`;
}

function renderSection(block: EmailBlock): string {
  const s = block.styles ?? {};
  const bg = s.gradientStart && s.gradientEnd
    ? `linear-gradient(${s.gradientDir ?? "to right"}, ${s.gradientStart}, ${s.gradientEnd})`
    : s.background ?? "#f8f8f8";
  return `<div style="padding:${s.paddingTop ?? 24}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 24}px ${s.paddingLeft ?? 24}px;background:${bg};">${block.content ?? ""}</div>`;
}

function renderHero(block: EmailBlock): string {
  const s = block.styles ?? {};
  const bg = s.gradientStart && s.gradientEnd
    ? `linear-gradient(${s.gradientDir ?? "135deg"}, ${s.gradientStart}, ${s.gradientEnd})`
    : block.src ? `url(${block.src}) center/cover no-repeat` : s.background ?? "#1a1a1a";
  const btnHtml = block.heroButtonLabel
    ? `<a href="${block.heroButtonHref ?? "#"}" target="_blank" style="display:inline-block;padding:14px 32px;background:${block.heroButtonBg ?? "#f97316"};color:#fff;font-size:16px;font-weight:700;text-decoration:none;border-radius:6px;margin-top:${block.heroSubtext ? 24 : 16}px;">${block.heroButtonLabel}</a>`
    : "";
  const subtextHtml = block.heroSubtext ? `<p style="margin:12px 0 0;font-size:17px;color:rgba(255,255,255,0.85);line-height:1.5;">${block.heroSubtext}</p>` : "";
  const overlay = block.src ? `<div style="position:absolute;inset:0;background:rgba(0,0,0,0.5);"></div>` : "";
  return `<div style="position:relative;padding:${s.paddingTop ?? 48}px ${s.paddingRight ?? 32}px ${s.paddingBottom ?? 48}px ${s.paddingLeft ?? 32}px;background:${bg};text-align:${s.textAlign ?? "center"};">
    ${overlay}
    <div style="position:relative;">
      <h1 style="margin:0;font-size:${s.fontSize ?? 36}px;font-weight:800;color:${s.color ?? "#ffffff"};line-height:1.2;">${block.content ?? "Your Amazing Headline"}</h1>
      ${subtextHtml}
      ${btnHtml}
    </div>
  </div>`;
}

function renderFeature(block: EmailBlock): string {
  const s = block.styles ?? {};
  const iconHtml = block.featureIcon ? `<p style="margin:0 0 12px;font-size:40px;line-height:1;">${block.featureIcon}</p>` : "";
  const bodyHtml = block.heroSubtext ? `<p style="margin:8px 0 0;font-size:14px;color:#666;line-height:1.5;">${block.heroSubtext}</p>` : "";
  return `<div style="padding:${s.paddingTop ?? 24}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 24}px ${s.paddingLeft ?? 24}px;background:${s.background ?? "#ffffff"};text-align:${s.textAlign ?? "center"};">
    ${iconHtml}
    <h3 style="margin:0;font-size:${s.fontSize ?? 20}px;font-weight:700;color:${s.color ?? "#111"};">${block.content ?? "Feature Title"}</h3>
    ${bodyHtml}
  </div>`;
}

function renderCard(block: EmailBlock): string {
  const s = block.styles ?? {};
  const imgHtml = block.src ? `<img src="${block.src}" alt="${block.alt ?? ""}" width="600" style="max-width:100%;height:auto;display:block;" />` : "";
  const btnHtml = block.heroButtonLabel ? `<a href="${block.heroButtonHref ?? "#"}" target="_blank" style="display:inline-block;padding:10px 20px;background:${s.accentColor ?? "#f97316"};color:#fff;font-size:14px;font-weight:700;text-decoration:none;border-radius:6px;margin-top:16px;">${block.heroButtonLabel}</a>` : "";
  return `<table cellpadding="0" cellspacing="0" border="0" width="100%" style="border:1px solid #e5e7eb;border-radius:${s.borderRadius ?? 8}px;overflow:hidden;background:${s.background ?? "#ffffff"};">
    <tr><td>${imgHtml}</td></tr>
    <tr><td style="padding:20px 24px;">
      <h3 style="margin:0 0 8px;font-size:20px;font-weight:700;color:#111;">${block.content ?? "Card Title"}</h3>
      <p style="margin:0;font-size:14px;color:#555;line-height:1.6;">${block.heroSubtext ?? ""}</p>
      ${btnHtml}
    </td></tr>
  </table>`;
}

function renderTestimonial(block: EmailBlock): string {
  const s = block.styles ?? {};
  const avatarHtml = block.avatarUrl ? `<img src="${block.avatarUrl}" alt="${block.author ?? ""}" width="64" height="64" style="border-radius:50%;display:block;margin:0 auto 16px;" />` : "";
  const roleHtml = block.authorRole ? `<p style="margin:4px 0 0;font-size:12px;color:#888;">${block.authorRole}</p>` : "";
  return `<div style="padding:${s.paddingTop ?? 32}px ${s.paddingRight ?? 32}px ${s.paddingBottom ?? 32}px ${s.paddingLeft ?? 32}px;background:${s.background ?? "#f9fafb"};text-align:center;">
    ${avatarHtml}
    <p style="margin:0 0 16px;font-size:${s.fontSize ?? 18}px;font-style:italic;color:${s.color ?? "#333"};line-height:1.6;">&ldquo;${block.content ?? "Great product!"}&rdquo;</p>
    <p style="margin:0;font-size:14px;font-weight:700;color:#111;">${block.author ?? "Customer"}</p>
    ${roleHtml}
  </div>`;
}

function renderCallout(block: EmailBlock): string {
  const s = block.styles ?? {};
  const iconHtml = block.calloutIcon ? `<span style="font-size:20px;margin-right:12px;flex-shrink:0;">${block.calloutIcon}</span>` : "";
  return `<div style="padding:${s.paddingTop ?? 16}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 16}px ${s.paddingLeft ?? 24}px;background:${s.background ?? "#fff7ed"};border-left:4px solid ${s.accentColor ?? "#f97316"};">
    <table cellpadding="0" cellspacing="0" border="0"><tr>
      ${iconHtml ? `<td style="vertical-align:top;padding-top:2px;">${iconHtml}</td>` : ""}
      <td style="font-size:${s.fontSize ?? 15}px;color:${s.color ?? "#333"};line-height:1.5;">${block.content ?? ""}</td>
    </tr></table>
  </div>`;
}

function renderStats(block: EmailBlock): string {
  const s = block.styles ?? {};
  const stats = block.stats ?? [{ value: "10K+", label: "Customers" }, { value: "99%", label: "Satisfaction" }, { value: "24/7", label: "Support" }];
  const cells = stats.map((stat, i) =>
    `<td style="width:${Math.floor(100 / stats.length)}%;text-align:center;padding:16px 12px;${i < stats.length - 1 ? "border-right:1px solid #e5e7eb;" : ""}">
      <p style="margin:0 0 4px;font-size:32px;font-weight:800;color:${s.accentColor ?? "#f97316"};line-height:1;">${stat.value}</p>
      <p style="margin:0;font-size:12px;color:#666;text-transform:uppercase;letter-spacing:0.05em;">${stat.label}</p>
    </td>`
  ).join("");
  return `<div style="padding:${s.paddingTop ?? 16}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 16}px ${s.paddingLeft ?? 24}px;background:${s.background ?? "#ffffff"};">
    <table cellpadding="0" cellspacing="0" border="0" width="100%"><tr>${cells}</tr></table>
  </div>`;
}

function renderCoupon(block: EmailBlock): string {
  const s = block.styles ?? {};
  const discountHtml = block.couponDiscount ? `<p style="margin:0 0 8px;font-size:42px;font-weight:800;color:${s.accentColor ?? "#f97316"};line-height:1;">${block.couponDiscount}</p>` : "";
  const codeHtml = block.couponCode ? `<p style="margin:16px 0 0;display:inline-block;padding:10px 24px;background:#1a1a1a;color:#fff;font-family:monospace;font-size:20px;font-weight:700;letter-spacing:0.15em;border-radius:4px;">${block.couponCode}</p>` : "";
  const expiryHtml = block.couponExpiry ? `<p style="margin:12px 0 0;font-size:12px;color:#999;">Expires: ${block.couponExpiry}</p>` : "";
  return `<div style="padding:${s.paddingTop ?? 24}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 24}px ${s.paddingLeft ?? 24}px;background:${s.background ?? "#fff"};">
    <div style="border:2px dashed ${s.accentColor ?? "#f97316"};border-radius:8px;padding:24px 32px;text-align:center;">
      ${discountHtml}
      <p style="margin:0;font-size:${s.fontSize ?? 16}px;color:${s.color ?? "#333"};">${block.content ?? "Use this exclusive offer"}</p>
      ${codeHtml}
      ${expiryHtml}
    </div>
  </div>`;
}

function renderCountdown(block: EmailBlock): string {
  const s = block.styles ?? {};
  const target = block.countdownTarget ? new Date(block.countdownTarget) : new Date(Date.now() + 7 * 86400000);
  const diff = Math.max(0, target.getTime() - Date.now());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  const units = [["Days", days], ["Hours", hours], ["Mins", mins], ["Secs", secs]] as [string, number][];
  const cells = units.map(([label, val]) =>
    `<td style="text-align:center;padding:0 6px;">
      <div style="width:70px;height:70px;background:${s.accentColor ?? "#f97316"};border-radius:8px;display:table-cell;text-align:center;vertical-align:middle;font-size:28px;font-weight:800;color:#fff;">${val}</div>
      <p style="margin:6px 0 0;font-size:11px;color:#888;text-transform:uppercase;">${label}</p>
    </td>`
  ).join("");
  const headerHtml = block.content ? `<p style="margin:0 0 16px;font-size:16px;color:#ccc;">${block.content}</p>` : "";
  return `<div style="padding:${s.paddingTop ?? 32}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 32}px ${s.paddingLeft ?? 24}px;background:${s.background ?? "#1a1a1a"};text-align:center;">
    ${headerHtml}
    <table cellpadding="0" cellspacing="0" border="0" style="display:inline-table;"><tr>${cells}</tr></table>
  </div>`;
}

function renderProgress(block: EmailBlock): string {
  const s = block.styles ?? {};
  const pct = Math.min(100, Math.max(0, block.progressValue ?? 75));
  const labelHtml = block.progressLabel
    ? `<table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:6px;"><tr>
        <td style="font-size:13px;color:${s.color ?? "#333"};">${block.progressLabel}</td>
        <td align="right" style="font-size:13px;font-weight:700;color:${s.accentColor ?? "#f97316"};">${pct}%</td>
      </tr></table>`
    : "";
  return `<div style="padding:${s.paddingTop ?? 16}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 16}px ${s.paddingLeft ?? 24}px;background:${s.background ?? "#fff"};">
    ${labelHtml}
    <div style="background:#e5e7eb;border-radius:100px;height:12px;overflow:hidden;">
      <div style="width:${pct}%;height:100%;background:${s.accentColor ?? "#f97316"};border-radius:100px;"></div>
    </div>
  </div>`;
}

function renderTable(block: EmailBlock): string {
  const s = block.styles ?? {};
  const rows = block.tableRows ?? [
    { cells: ["Header 1", "Header 2", "Header 3"], isHeader: true },
    { cells: ["Row 1, Col 1", "Row 1, Col 2", "Row 1, Col 3"] },
  ];
  const rowsHtml = rows.map(row =>
    row.isHeader
      ? `<tr>${row.cells.map(c => `<th style="padding:10px 14px;background:${s.accentColor ?? "#1a1a1a"};color:#fff;text-align:left;font-size:13px;">${c}</th>`).join("")}</tr>`
      : `<tr>${row.cells.map(c => `<td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;color:${s.color ?? "#333"};font-size:${s.fontSize ?? 14}px;">${c}</td>`).join("")}</tr>`
  ).join("");
  return `<div style="padding:${s.paddingTop ?? 0}px ${s.paddingRight ?? 0}px ${s.paddingBottom ?? 0}px ${s.paddingLeft ?? 0}px;background:${s.background ?? "#fff"};">
    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;">${rowsHtml}</table>
  </div>`;
}

function renderBadge(block: EmailBlock): string {
  const s = block.styles ?? {};
  return `<div style="padding:${s.paddingTop ?? 12}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 12}px ${s.paddingLeft ?? 24}px;text-align:${s.textAlign ?? "center"};background:${s.background ?? "transparent"};">
    <span style="display:inline-block;padding:6px 16px;background:${block.badgeColor ?? "#f97316"};color:#fff;font-size:${s.fontSize ?? 13}px;font-weight:700;border-radius:100px;letter-spacing:0.03em;">${block.content ?? "NEW"}</span>
  </div>`;
}

function renderEmailHeader(block: EmailBlock): string {
  const s = block.styles ?? {};
  const align = s.textAlign ?? "center";
  const logoHtml = block.logoUrl
    ? `<img src="${block.logoUrl}" alt="${block.companyName ?? ""}" height="40" style="height:40px;width:auto;vertical-align:middle;margin-right:12px;" />`
    : `<span style="display:inline-block;width:40px;height:40px;background:#f97316;border-radius:8px;text-align:center;line-height:40px;font-size:20px;vertical-align:middle;margin-right:12px;">&#9993;</span>`;
  return `<div style="padding:${s.paddingTop ?? 24}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 24}px ${s.paddingLeft ?? 24}px;background:${s.background ?? "#1a1a1a"};text-align:${align};">
    ${logoHtml}<span style="font-size:${s.fontSize ?? 22}px;font-weight:800;color:${s.color ?? "#ffffff"};vertical-align:middle;">${block.companyName ?? "Company"}</span>
  </div>`;
}

function renderEmailFooter(block: EmailBlock): string {
  const s = block.styles ?? {};
  return `<div style="padding:${s.paddingTop ?? 24}px ${s.paddingRight ?? 24}px ${s.paddingBottom ?? 24}px ${s.paddingLeft ?? 24}px;background:${s.background ?? "#f4f4f4"};text-align:center;border-top:1px solid #e0e0e0;">
    <p style="margin:0 0 8px;font-size:12px;color:#888;line-height:1.5;">${block.address ?? "123 Main St, City, State 12345"}</p>
    <p style="margin:0;font-size:12px;color:#888;">
      <a href="${block.unsubscribeUrl ?? "#"}" style="color:#f97316;text-decoration:underline;">Unsubscribe</a>
      &nbsp;&middot;&nbsp;
      <a href="#" style="color:#888;text-decoration:none;">View in browser</a>
    </p>
  </div>`;
}
