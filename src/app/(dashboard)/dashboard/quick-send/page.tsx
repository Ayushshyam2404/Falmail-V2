"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { toast } from "sonner";
import {
  Send, CheckCircle2, XCircle, Monitor, Smartphone, RefreshCw,
  Minus, Type, Upload, ImagePlus, Loader2, Trash2, Code2,
  Layout, Square, ArrowUpDown, Heading2, MousePointerClick, Star,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

// ── Types ──────────────────────────────────────────────────────────────────────

interface SendResult { sent: number; failed: number; errors: string[]; }
interface Asset { id: string; url: string; name: string; }

// ── Draggable content blocks ───────────────────────────────────────────────────

interface Block {
  type: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  html: string;
}

const BLOCKS: Block[] = [
  {
    type: "text",
    label: "Text",
    icon: Type,
    html: `<p style="margin:0 0 14px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.7;color:#374151;">Your text here.</p>`,
  },
  {
    type: "heading",
    label: "Heading",
    icon: Heading2,
    html: `<h2 style="margin:0 0 12px;font-family:Arial,Helvetica,sans-serif;font-size:24px;font-weight:700;color:#111827;line-height:1.3;">Your Heading</h2>`,
  },
  {
    type: "image",
    label: "Image",
    icon: ImagePlus,
    html: `<img src="https://placehold.co/600x240/f3f4f6/94a3b8?text=Image+Block" alt="Image" style="width:100%;max-width:100%;height:auto;display:block;" />`,
  },
  {
    type: "button",
    label: "Button",
    icon: Square,
    html: `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:16px 0;"><tr><td align="center"><a href="#" style="display:inline-block;padding:13px 30px;background-color:#f97316;color:#ffffff;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:700;border-radius:6px;">Click Here</a></td></tr></table>`,
  },
  {
    type: "divider",
    label: "Divider",
    icon: Minus,
    html: `<hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0;" />`,
  },
  {
    type: "spacer",
    label: "Spacer",
    icon: ArrowUpDown,
    html: `<div style="height:32px;line-height:32px;">&nbsp;</div>`,
  },
  {
    type: "two-col",
    label: "2 Columns",
    icon: Layout,
    html: `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px;"><tr><td width="50%" valign="top" style="padding-right:12px;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#374151;line-height:1.6;">Left column</td><td width="50%" valign="top" style="padding-left:12px;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#374151;line-height:1.6;">Right column</td></tr></table>`,
  },
  {
    type: "html",
    label: "HTML",
    icon: Code2,
    html: `<div style="padding:12px;background:#f9fafb;border:1px dashed #d1d5db;font-family:monospace;font-size:13px;color:#6b7280;">Custom HTML block</div>`,
  },
];

// ── Default empty canvas ───────────────────────────────────────────────────────

const EMPTY_SRCDOC = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  body { margin: 0; padding: 0; background-color: #f4f4f5; font-family: Arial, sans-serif; }
  .email-wrapper { width: 100%; table-layout: fixed; background-color: #f4f4f5; }
  .email-content { max-width: 600px; width: 100%; margin: 0 auto; background-color: #ffffff; }
  .placeholder { text-align: center; color: #9ca3af; padding: 40px; user-select: none; }
  .placeholder svg { opacity: 0.25; margin: 0 auto 14px; display: block; }
  .placeholder p { margin: 0 0 6px; font-size: 14px; font-weight: 600; opacity: 0.45; }
  .placeholder small { font-size: 12px; opacity: 0.3; }
</style>
</head>
<body>
  <table class="email-wrapper" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td align="center" valign="top">
        <table class="email-content" width="600" cellpadding="0" cellspacing="0" border="0" align="center">
          <tr>
            <td id="canvas-root" style="padding: 20px; min-height: 400px; vertical-align: top; text-align: left; position: relative;">
              <div class="placeholder">
                <svg xmlns='http://www.w3.org/2000/svg' width='52' height='52' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.2' stroke-linecap='round' stroke-linejoin='round'><rect width='18' height='18' x='3' y='3' rx='2'/><path d='M3 9h18'/><path d='M3 15h18'/><path d='M9 3v18'/><path d='M15 3v18'/></svg>
                <p>Drag elements from the left panel</p>
                <small>or use the Paste tab to load a full HTML email</small>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

// ── Main page ──────────────────────────────────────────────────────────────────

export default function QuickSendPage() {
  const [form, setForm] = useState({ to: "", subject: "", fromName: "", html: "" });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SendResult | null>(null);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [showSource, setShowSource] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [activeTab, setActiveTab] = useState<"elements" | "media" | "paste" | "style">("elements");
  const [pasteHtml, setPasteHtml] = useState("");
  const [selectedEl, setSelectedEl] = useState<HTMLElement | null>(null);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [assetsLoading, setAssetsLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isDragging, setIsDragging] = useState(false);

  // Refs
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const selectedElRef = useRef<HTMLElement | null>(null);
  const formHtmlRef = useRef("");   // mirrors form.html for use inside iframe callbacks
  const isUpdatingFromIframe = useRef(false);

  // Keep refs in sync
  useEffect(() => { formHtmlRef.current = form.html; }, [form.html]);
  useEffect(() => { selectedElRef.current = selectedEl; }, [selectedEl]);

  const [imgWidth, setImgWidth] = useState<number>(600);
  const [outerBg, setOuterBg] = useState("#f4f4f5");
  const [innerBg, setInnerBg] = useState("#ffffff");
  const [canvasPadding, setCanvasPadding] = useState(20);
  const [emailAlign, setEmailAlign] = useState<"center" | "left">("center");

  const rgbToHex = useCallback((rgb: string): string => {
    if (!rgb) return "";
    if (rgb.startsWith("#")) return rgb;
    const match = rgb.match(/^rgb\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i);
    if (match) {
      return "#" + match.slice(1).map(x => {
        const hex = parseInt(x).toString(16);
        return hex.length === 1 ? "0" + hex : hex;
      }).join("");
    }
    return rgb;
  }, []);

  const findImage = useCallback((el: HTMLElement | null): HTMLImageElement | null => {
    if (!el) return null;
    if (el.tagName === "IMG") return el as HTMLImageElement;
    return el.querySelector("img");
  }, []);

  const makeBlocksDraggable = useCallback(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    const canvasRoot = doc.getElementById('canvas-root') || doc.body;
    Array.from(canvasRoot.children).forEach((child) => {
      const el = child as HTMLElement;
      if (el.id !== "img-resize-handle" && !el.classList.contains("placeholder")) {
        el.setAttribute("draggable", "true");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if (!(el as any).dragListenersAdded) {
          el.addEventListener("dragstart", (e) => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (window as any).draggedCanvasEl = el;
            if (e.dataTransfer) {
              e.dataTransfer.setData("text/plain", "canvas-el");
              e.dataTransfer.effectAllowed = "move";
            }
          });
          el.addEventListener("dragend", () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (window as any).draggedCanvasEl = null;
          });
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (el as any).dragListenersAdded = true;
        }
      }
    });
  }, []);

  const updateOuterBg = (color: string) => {
    setOuterBg(color);
    const doc = iframeRef.current?.contentDocument;
    if (doc) {
      const wrapper = doc.querySelector(".email-wrapper") as HTMLElement;
      if (wrapper) wrapper.style.backgroundColor = color;
      doc.body.style.backgroundColor = color;
      syncIframeToState();
    }
  };

  const updateInnerBg = (color: string) => {
    setInnerBg(color);
    const doc = iframeRef.current?.contentDocument;
    if (doc) {
      const content = doc.querySelector(".email-content") as HTMLElement;
      if (content) content.style.backgroundColor = color;
      syncIframeToState();
    }
  };

  const updateCanvasPadding = (pad: number) => {
    setCanvasPadding(pad);
    const doc = iframeRef.current?.contentDocument;
    if (doc) {
      const canvasRoot = doc.getElementById("canvas-root") as HTMLElement;
      if (canvasRoot) canvasRoot.style.padding = `${pad}px`;
      syncIframeToState();
    }
  };

  const updateEmailAlign = (align: "center" | "left") => {
    setEmailAlign(align);
    const doc = iframeRef.current?.contentDocument;
    if (doc) {
      const content = doc.querySelector(".email-content") as HTMLElement;
      if (content) {
        content.style.margin = align === "center" ? "0 auto" : "0 auto 0 0";
        content.setAttribute("align", align);
        
        // Also update the wrapping td cell inside .email-wrapper for absolute alignment consistency in email clients
        const wrapperCell = content.closest("td");
        if (wrapperCell) {
          wrapperCell.setAttribute("align", align);
        }
      }
      syncIframeToState();
    }
  };

  const [isFreePos, setIsFreePos] = useState(false);

  useEffect(() => {
    const isAbsolute = selectedEl ? selectedEl.style.position === "absolute" : false;
    const timer = setTimeout(() => {
      setIsFreePos(isAbsolute);
    }, 0);
    return () => clearTimeout(timer);
  }, [selectedEl]);

  const toggleFreePosition = () => {
    if (!selectedEl) return;
    const isFree = selectedEl.style.position === "absolute";
    if (isFree) {
      selectedEl.style.removeProperty("position");
      selectedEl.style.removeProperty("left");
      selectedEl.style.removeProperty("top");
      selectedEl.style.removeProperty("z-index");
      selectedEl.style.removeProperty("cursor");
      setIsFreePos(false);
    } else {
      selectedEl.style.position = "absolute";
      const rect = selectedEl.getBoundingClientRect();
      const doc = iframeRef.current?.contentDocument;
      const scrollTop = doc?.documentElement.scrollTop || 0;
      const scrollLeft = doc?.documentElement.scrollLeft || 0;
      selectedEl.style.left = `${rect.left + scrollLeft}px`;
      selectedEl.style.top = `${rect.top + scrollTop}px`;
      selectedEl.style.zIndex = "1000";
      selectedEl.style.cursor = "move";
      setIsFreePos(true);
    }
    syncIframeToState();
  };

  const updateResizeHandle = useCallback((selectedElement: HTMLElement | null) => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;

    // Remove existing handle if any
    const existing = doc.getElementById("img-resize-handle");
    if (existing) existing.remove();

    const img = findImage(selectedElement);
    if (!img) return;

    const handle = doc.createElement("div");
    handle.id = "img-resize-handle";
    handle.style.cssText = "position: absolute; width: 10px; height: 10px; background: #f97316; border: 1px solid white; cursor: se-resize; z-index: 2147483647; box-shadow: 0 1px 3px rgba(0,0,0,0.3); border-radius: 2px;";
    handle.setAttribute("contenteditable", "false");

    const updateHandlePosition = () => {
      const rect = img.getBoundingClientRect();
      const scrollTop = doc.defaultView?.scrollY || doc.documentElement.scrollTop;
      const scrollLeft = doc.defaultView?.scrollX || doc.documentElement.scrollLeft;
      handle.style.left = `${rect.right + scrollLeft - 5}px`;
      handle.style.top = `${rect.bottom + scrollTop - 5}px`;
    };

    // Position it initially
    updateHandlePosition();
    doc.body.appendChild(handle);

    // Watch for image loading/resizing to re-position
    img.addEventListener("load", updateHandlePosition);

    // Wire up dragging
    let isDragging = false;
    let startX = 0;
    let startWidth = 0;

    const handleMouseDown = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      isDragging = true;
      startX = e.clientX;
      startWidth = img.clientWidth || img.offsetWidth;

      const handleMouseMove = (moveEvent: MouseEvent) => {
        if (!isDragging) return;
        const deltaX = moveEvent.clientX - startX;
        const newWidth = Math.max(50, Math.min(600, startWidth + deltaX));
        
        img.setAttribute("width", String(newWidth));
        img.style.width = `${newWidth}px`;
        img.style.maxWidth = "100%";
        img.style.height = "auto";

        setImgWidth(newWidth);
        updateHandlePosition();
      };

      const handleMouseUp = () => {
        isDragging = false;
        doc.removeEventListener("mousemove", handleMouseMove);
        doc.removeEventListener("mouseup", handleMouseUp);
        syncIframeToState();
      };

      doc.addEventListener("mousemove", handleMouseMove);
      doc.addEventListener("mouseup", handleMouseUp);
    };

    handle.addEventListener("mousedown", handleMouseDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [findImage]);

  // Update slider width whenever selection changes
  useEffect(() => {
    const img = findImage(selectedEl);
    if (img) {
      const widthAttr = img.getAttribute("width");
      let width = 600;
      if (widthAttr && !isNaN(Number(widthAttr))) {
        width = Number(widthAttr);
      } else {
        const styleWidth = img.style.width;
        if (styleWidth && styleWidth.endsWith("px")) {
          const val = Number(styleWidth.replace("px", ""));
          if (!isNaN(val)) {
            width = val;
          } else {
            width = img.clientWidth || 600;
          }
        } else {
          width = img.clientWidth || 600;
        }
      }
      
      const targetWidth = width;
      const timer = setTimeout(() => {
        setImgWidth(targetWidth);
      }, 0);

      // Setup the resize drag handle
      updateResizeHandle(selectedEl);

      return () => {
        clearTimeout(timer);
      };
    } else {
      const doc = iframeRef.current?.contentDocument;
      if (doc) {
        const existing = doc.getElementById("img-resize-handle");
        if (existing) existing.remove();
      }
    }
  }, [selectedEl, findImage, updateResizeHandle]);

  const changeImageWidth = (w: number) => {
    setImgWidth(w);
    const img = findImage(selectedEl);
    if (img) {
      img.setAttribute("width", String(w));
      img.style.width = `${w}px`;
      img.style.maxWidth = "100%";
      img.style.height = "auto";
      syncIframeToState();
    }
  };

  // ── Iframe syncing (External -> Iframe) ────────────────────────────────────

  useEffect(() => {
    // If the HTML change came from typing inside the iframe, don't reload it
    if (isUpdatingFromIframe.current) {
      isUpdatingFromIframe.current = false;
      return;
    }
    const doc = iframeRef.current?.contentDocument;
    if (doc) {
      doc.open();
      doc.write(form.html || EMPTY_SRCDOC);
      doc.close();
      // The browser will fire 'load' on the iframe which calls handleIframeLoad
    }
  }, [form.html]);

  // ── Load assets ─────────────────────────────────────────────────────────────

  useEffect(() => {
    fetch("/api/assets")
      .then((r) => r.json())
      .then((d) => setAssets(Array.isArray(d) ? d : []))
      .catch(() => setAssets([]))
      .finally(() => setAssetsLoading(false));
  }, []);

  // ── Iframe management ────────────────────────────────────────────────────────

  /** Re-sizes iframe to its content height and wires up click-to-select */
  const handleIframeLoad = useCallback(() => {
    const iframe = iframeRef.current;
    const doc = iframe?.contentDocument;
    if (!iframe || !doc || !doc.body) return;

    // Auto-height
    const autoHeight = () => {
      iframe.style.height = "0px";
      const h = Math.max(
        doc.documentElement.scrollHeight,
        doc.body.scrollHeight,
        440
      );
      iframe.style.height = h + "px";
    };
    autoHeight();

    // Make everything editable!
    doc.body.contentEditable = "true";

    // Read current styles
    const wrapper = doc.querySelector(".email-wrapper") as HTMLElement;
    const body = doc.body;
    if (wrapper) setOuterBg(rgbToHex(wrapper.style.backgroundColor) || "#f4f4f5");
    else if (body) setOuterBg(rgbToHex(body.style.backgroundColor) || "#f4f4f5");

    const content = doc.querySelector(".email-content") as HTMLElement;
    if (content) {
      setInnerBg(rgbToHex(content.style.backgroundColor) || "#ffffff");
      const margin = content.style.margin;
      const alignAttr = content.getAttribute("align");
      const isLeft = margin === "0px auto 0px 0px" || margin === "0 auto 0 0" || alignAttr === "left";
      setEmailAlign(isLeft ? "left" : "center");
    }

    const canvasRootEl = doc.getElementById("canvas-root") as HTMLElement;
    if (canvasRootEl) {
      const pad = parseInt(canvasRootEl.style.padding || "20");
      setCanvasPadding(isNaN(pad) ? 20 : pad);
    }

    makeBlocksDraggable();

    // Allow dragging directly into iframe
    doc.body.addEventListener("dragover", (e) => {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
    });

    doc.body.addEventListener("drop", (e) => {
      e.preventDefault();

      // Check if we are moving an existing element inside the canvas!
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const draggedEl = (window as any).draggedCanvasEl as HTMLElement | null;
      if (draggedEl) {
        const target = e.target as HTMLElement;
        const canvasRoot = doc.getElementById('canvas-root') || doc.body;

        // Find the block parent of target (direct child of canvasRoot)
        let dropTarget: HTMLElement | null = target;
        while (dropTarget && dropTarget.parentElement && dropTarget.parentElement !== canvasRoot) {
          dropTarget = dropTarget.parentElement as HTMLElement;
        }

        if (dropTarget && dropTarget !== canvasRoot) {
          const rect = dropTarget.getBoundingClientRect();
          const midY = rect.top + rect.height / 2;
          if (e.clientY < midY) {
            dropTarget.insertAdjacentElement("beforebegin", draggedEl);
          } else {
            dropTarget.insertAdjacentElement("afterend", draggedEl);
          }
        } else {
          canvasRoot.appendChild(draggedEl);
        }

        syncIframeToState();
        makeBlocksDraggable();
        toast.success("Block moved");
        return;
      }

      const html = e.dataTransfer?.getData("application/x-block-html");
      if (!html) return;

      // Remove placeholder if it exists
      const placeholder = doc.querySelector('.placeholder');
      if (placeholder) placeholder.remove();

      const target = e.target as HTMLElement;
      if (target && target.insertAdjacentHTML && target !== doc.body && target.id !== 'canvas-root') {
        const tag = target.tagName.toLowerCase();
        // For block level or media elements, insert before or after based on mouse position
        if (['img', 'p', 'h1', 'h2', 'h3', 'table', 'div'].includes(tag)) {
          const rect = target.getBoundingClientRect();
          const midY = rect.top + rect.height / 2;
          if (e.clientY < midY) {
            target.insertAdjacentHTML("beforebegin", html);
          } else {
            target.insertAdjacentHTML("afterend", html);
          }
        } else {
          target.insertAdjacentHTML("afterend", html);
        }
      } else {
        // Fallback to canvas root
        const root = doc.getElementById('canvas-root') || doc.body;
        root.insertAdjacentHTML("beforeend", html);
      }
      
      syncIframeToState();
      makeBlocksDraggable();
      toast.success("Block inserted");
    });

    // Sync on input (typing)
    doc.body.addEventListener("input", () => {
      autoHeight();
      syncIframeToState();
    });

    // Prevent links from navigating away when clicked
    doc.addEventListener("click", (e) => {
      if ((e.target as HTMLElement).closest("a")) {
        e.preventDefault();
      }
    });

    // Drag-to-move absolutely positioned elements (Canva Mode!)
    doc.addEventListener("mousedown", (e) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Find if clicked element or any parent is absolute
      let el: HTMLElement | null = target;
      const canvasRoot = doc.getElementById("canvas-root") || doc.body;
      while (el && el !== doc.body && el !== canvasRoot) {
        if (el.style.position === "absolute") {
          break;
        }
        el = el.parentElement as HTMLElement;
      }

      if (el && el !== doc.body && el !== canvasRoot && el.style.position === "absolute") {
        e.preventDefault();
        e.stopPropagation();

        let isDraggingEl = true;
        const startX = e.clientX;
        const startY = e.clientY;
        const origLeft = parseInt(el.style.left || "0");
        const origTop = parseInt(el.style.top || "0");

        const handleMouseMove = (moveEvent: MouseEvent) => {
          if (!isDraggingEl) return;
          const dx = moveEvent.clientX - startX;
          const dy = moveEvent.clientY - startY;
          el!.style.left = `${origLeft + dx}px`;
          el!.style.top = `${origTop + dy}px`;

          // Re-position selection outline and resize handle in real time!
          if (selectedElRef.current === el) {
            updateResizeHandle(el);
          }
        };

        const handleMouseUp = () => {
          isDraggingEl = false;
          doc.removeEventListener("mousemove", handleMouseMove);
          doc.removeEventListener("mouseup", handleMouseUp);
          syncIframeToState();
        };

        doc.addEventListener("mousemove", handleMouseMove);
        doc.addEventListener("mouseup", handleMouseUp);
      }
    });

    // Click anywhere in the iframe to select a top-level element
    doc.addEventListener("click", (e) => {
      const target = e.target as HTMLElement | null;
      if (!target || target === doc.body || target.tagName === "HTML") {
        clearSelection();
        return;
      }
      
      // Walk up to a direct child of #canvas-root
      const canvasRoot = doc.getElementById("canvas-root") || doc.body;
      let el: HTMLElement | null = target;
      while (el && el.parentElement && el.parentElement !== canvasRoot && el.parentElement !== doc.body) {
        el = el.parentElement as HTMLElement;
      }
      if (!el || el === doc.body || el === canvasRoot) { clearSelection(); return; }

      // Deselect previous
      const prev = selectedElRef.current;
      if (prev) {
        prev.style.removeProperty("outline");
        prev.style.removeProperty("outline-style");
        prev.style.removeProperty("outline-color");
        prev.style.removeProperty("outline-width");
        prev.style.removeProperty("outline-offset");
      }

      // Highlight selected
      el.style.outline = "2px solid #f97316";
      el.style.outlineOffset = "2px";
      selectedElRef.current = el;
      setSelectedEl(el);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [makeBlocksDraggable, rgbToHex]);

  function clearSelection() {
    const prev = selectedElRef.current;
    if (prev) {
      prev.style.removeProperty("outline");
      prev.style.removeProperty("outline-style");
      prev.style.removeProperty("outline-color");
      prev.style.removeProperty("outline-width");
      prev.style.removeProperty("outline-offset");
    }
    const doc = iframeRef.current?.contentDocument;
    if (doc) {
      const existing = doc.getElementById("img-resize-handle");
      if (existing) existing.remove();
    }
    selectedElRef.current = null;
    setSelectedEl(null);
  }

  /** Re-serialize the iframe DOM back to form.html (used after element deletion and typing) */
  function syncIframeToState() {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return "";
    
    // Strip styling/attributes we don't want saved
    const outlines: { el: HTMLElement, outline: string, outlineStyle: string, outlineColor: string, outlineWidth: string, offset: string }[] = [];
    doc.querySelectorAll("[style]").forEach((el) => {
      const h = el as HTMLElement;
      if (h.style.outline || h.style.outlineStyle || h.style.outlineColor || h.style.outlineWidth) {
        outlines.push({
          el: h,
          outline: h.style.outline,
          outlineStyle: h.style.outlineStyle,
          outlineColor: h.style.outlineColor,
          outlineWidth: h.style.outlineWidth,
          offset: h.style.offset || h.style.outlineOffset
        });
        h.style.removeProperty("outline");
        h.style.removeProperty("outline-style");
        h.style.removeProperty("outline-color");
        h.style.removeProperty("outline-width");
        h.style.removeProperty("outline-offset");
        if (!h.getAttribute("style")) h.removeAttribute("style");
      }
    });

    // Strip resize handle!
    const resizeHandle = doc.getElementById("img-resize-handle");
    if (resizeHandle) resizeHandle.remove();

    const bodyWasEditable = doc.body.hasAttribute("contenteditable");
    if (bodyWasEditable) doc.body.removeAttribute("contenteditable");

    const html = doc.documentElement.outerHTML;

    // Restore them for the live preview
    if (bodyWasEditable) doc.body.setAttribute("contenteditable", "true");
    outlines.forEach(({ el, outline, outlineStyle, outlineColor, outlineWidth, offset }) => {
      if (outline) el.style.outline = outline;
      if (outlineStyle) el.style.outlineStyle = outlineStyle;
      if (outlineColor) el.style.outlineColor = outlineColor;
      if (outlineWidth) el.style.outlineWidth = outlineWidth;
      if (offset) el.style.outlineOffset = offset;
    });

    // Re-setup resize handle if an image is selected
    if (selectedElRef.current) {
      updateResizeHandle(selectedElRef.current);
    }

    makeBlocksDraggable();

    isUpdatingFromIframe.current = true;
    setForm((f) => ({ ...f, html }));
    return html;
  }

  // ── Drag & drop ──────────────────────────────────────────────────────────────

  function startDrag(e: React.DragEvent, html: string) {
    setIsDragging(true);
    e.dataTransfer.setData("application/x-block-html", html);
    e.dataTransfer.effectAllowed = "copy";
  }

  function endDrag() {
    setIsDragging(false);
    setDragOver(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    setDragOver(false);
    const html = e.dataTransfer.getData("application/x-block-html");
    if (!html) return;
    // Append block to the existing email HTML
    setForm((f) => ({ ...f, html: (f.html || "") + html }));
    toast.success("Block added to email");
  }

  // ── Paste HTML ───────────────────────────────────────────────────────────────

  function applyPastedHtml(replace: boolean) {
    if (!pasteHtml.trim()) return toast.error("Paste some HTML first");
    clearSelection();
    
    let finalHtml = pasteHtml;
    // If it's just a fragment (no <body>), wrap it in our centered layout so it's not left-aligned
    if (!finalHtml.toLowerCase().includes("<body")) {
      finalHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  body { margin: 0; padding: 0; background-color: #f4f4f5; font-family: Arial, sans-serif; }
  .email-wrapper { width: 100%; table-layout: fixed; background-color: #f4f4f5; }
  .email-content { max-width: 600px; width: 100%; margin: 0 auto; background-color: #ffffff; }
</style>
</head>
<body>
  <table class="email-wrapper" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td align="center" valign="top">
        <table class="email-content" width="600" cellpadding="0" cellspacing="0" border="0" align="center">
          <tr>
            <td id="canvas-root" style="padding: 0; vertical-align: top; text-align: left; position: relative;">
              ${finalHtml}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
    }

    if (replace) {
      setForm((f) => ({ ...f, html: finalHtml }));
    } else {
      setForm((f) => ({ ...f, html: (f.html || "") + finalHtml }));
    }
    toast.success(replace ? "HTML loaded onto canvas!" : "HTML appended to canvas!");
  }

  // ── Element deletion ─────────────────────────────────────────────────────────

  function deleteSelectedEl() {
    const el = selectedElRef.current;
    if (!el) return;
    el.style.removeProperty("outline");
    el.style.removeProperty("outline-offset");
    el.remove();
    syncIframeToState();
    selectedElRef.current = null;
    setSelectedEl(null);
    toast.success("Element deleted");
  }

  // ── Form field change ────────────────────────────────────────────────────────

  function handleFieldChange(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  // ── Send ─────────────────────────────────────────────────────────────────────

  async function handleSend() {
    if (!form.to.trim()) return toast.error("Please enter at least one recipient");
    if (!form.subject.trim()) return toast.error("Please enter a subject");
    
    // Final sync and clean from iframe DOM directly
    const cleanHtml = syncIframeToState() || form.html;
    if (!cleanHtml.trim()) return toast.error("Please add content to your email");
    
    setLoading(true);
    try {
      const res = await fetch("/api/quick-send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: form.to.split(",").map((e) => e.trim()).filter(Boolean),
          subject: form.subject,
          fromName: form.fromName || undefined,
          html: cleanHtml,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send");
      setResult(data);
      toast.success(`Sent to ${data.sent} recipient${data.sent !== 1 ? "s" : ""}!`);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setForm({ to: "", subject: "", fromName: "", html: "" });
    setResult(null);
    clearSelection();
  }

  // ── Upload Logo to Top ────────────────────────────────────────────────────────

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/assets", { method: "POST", body: fd });
      if (!res.ok) throw new Error("Upload failed");
      const asset: Asset = await res.json();
      
      // Auto-set at the top center of the canvas!
      const doc = iframeRef.current?.contentDocument;
      if (doc) {
        // Remove existing header-logo-row if any
        const existing = doc.getElementById("header-logo-row");
        if (existing) existing.remove();
        
        // Remove placeholder if it exists
        const placeholder = doc.querySelector('.placeholder');
        if (placeholder) placeholder.remove();

        const root = doc.getElementById("canvas-root") || doc.body;
        if (root) {
          const logoHtml = `<table id="header-logo-row" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 20px;">
            <tr>
              <td align="center" style="padding: 15px 0;">
                <img src="${asset.url}" alt="Logo" width="120" style="display: inline-block; max-width: 100%; height: auto;" />
              </td>
            </tr>
          </table>`;
          root.insertAdjacentHTML("afterbegin", logoHtml);
          syncIframeToState();
          toast.success("Logo automatically centered at the top!");
        }
      }
    } catch {
      toast.error("Logo upload failed");
    } finally {
      setLogoUploading(false);
      e.target.value = "";
    }
  }

  // ── Upload ───────────────────────────────────────────────────────────────────

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/assets", { method: "POST", body: fd });
      if (!res.ok) throw new Error("Upload failed");
      const asset: Asset = await res.json();
      setAssets((a) => [asset, ...a]);
      toast.success("Image uploaded!");
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function deleteAsset(id: string) {
    try {
      await fetch(`/api/assets/${id}`, { method: "DELETE" });
      setAssets((a) => a.filter((x) => x.id !== id));
    } catch {
      toast.error("Failed to delete");
    }
  }

  // ── Constants ────────────────────────────────────────────────────────────────

  const EMAIL_W = 600;
  const MOBILE_SCALE = 378 / EMAIL_W;

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="-m-5 sm:-m-7 md:-m-9 flex flex-col overflow-hidden h-[calc(100vh-56px)] md:h-[100vh] bg-background text-foreground transition-colors duration-200 select-none">

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ TOP BAR ━━━━━━━━━━━━━━ */}
      <header className="shrink-0 flex flex-col md:flex-row md:items-center justify-between gap-4 px-6 py-4.5 bg-apple-card border-b border-apple-border shadow-sm z-35">
        <div className="shrink-0 md:pr-4 md:border-r border-apple-border flex flex-col justify-center">
          <p className="text-[16px] font-bold text-foreground leading-tight tracking-tight">Quick Send</p>
          <p className="text-[10px] text-foreground/45 font-medium mt-0.5 whitespace-nowrap">Instant campaign delivery</p>
        </div>
        
        <div className="flex-1 flex flex-col sm:flex-row items-end gap-3.5 min-w-0">
          <div className="flex-1 w-full min-w-0 flex flex-col gap-1">
            <label className="text-[9px] font-bold text-foreground/45 uppercase tracking-wider px-0.5">Recipients (Comma separated)</label>
            <input
              value={form.to}
              onChange={(e) => handleFieldChange("to", e.target.value)}
              placeholder="recipient@example.com, another@example.com"
              className="w-full bg-apple-input-bg border border-apple-input-border text-[12px] font-medium text-foreground placeholder:text-foreground/30 rounded-xl px-3 py-1.5 focus:outline-none focus:bg-background focus:border-apple-blue focus:ring-4 focus:ring-apple-blue/15 transition-all duration-200"
            />
          </div>
          <div className="w-full sm:w-56 shrink-0 flex flex-col gap-1">
            <label className="text-[9px] font-bold text-foreground/45 uppercase tracking-wider px-0.5">Email Subject Line</label>
            <input
              value={form.subject}
              onChange={(e) => handleFieldChange("subject", e.target.value)}
              placeholder="Your email subject"
              className="w-full bg-apple-input-bg border border-apple-input-border text-[12px] font-medium text-foreground placeholder:text-foreground/30 rounded-xl px-3 py-1.5 focus:outline-none focus:bg-background focus:border-apple-blue focus:ring-4 focus:ring-apple-blue/15 transition-all duration-200"
            />
          </div>
          <div className="w-full sm:w-40 shrink-0 flex flex-col gap-1">
            <label className="text-[9px] font-bold text-foreground/45 uppercase tracking-wider px-0.5">Sender Name (From)</label>
            <input
              value={form.fromName}
              onChange={(e) => handleFieldChange("fromName", e.target.value)}
              placeholder="e.g. Acme Corp"
              className="w-full bg-apple-input-bg border border-apple-input-border text-[12px] font-medium text-foreground placeholder:text-foreground/30 rounded-xl px-3 py-1.5 focus:outline-none focus:bg-background focus:border-apple-blue focus:ring-4 focus:ring-apple-blue/15 transition-all duration-200"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 self-end md:self-auto pt-1 md:pt-0">
          {result && (
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-foreground/50 hover:text-foreground hover:bg-foreground/[0.04] transition-all rounded-xl cursor-pointer active:scale-95"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reset
            </button>
          )}
          <button
            onClick={handleSend}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 bg-apple-blue text-white text-xs font-bold rounded-xl transition-all cursor-pointer active:scale-97 disabled:opacity-50 disabled:active:scale-100 shadow-md shadow-apple-blue/10 shrink-0"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            {loading ? "Sending…" : "Send Email"}
          </button>
        </div>
      </header>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ RESULT BANNER ━━━━━━━━━━━━━━━━━━━ */}
      {result && (
        <div className="shrink-0 flex items-center gap-4 px-6 py-2.5 bg-emerald-500/10 border-b border-emerald-500/15 text-xs font-semibold animate-slide-up">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> {result.sent} delivered
          </div>
          {result.failed > 0 && (
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <XCircle className="w-4 h-4 text-red-500" /> {result.failed} failed
            </div>
          )}
          {result.errors.map((e, i) => (
            <span key={i} className="text-[10px] text-red-500 bg-red-500/10 border border-red-500/15 px-2.5 py-0.5 rounded-full font-medium">{e}</span>
          ))}
        </div>
      )}

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━ MAIN EDITOR AREA ━━━━━━━━━━━━━━━━━━━ */}
      <div className="flex flex-1 overflow-hidden">

        {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ LEFT PANEL ━━━━━━━━━━━━━━━━ */}
        <aside className="w-[220px] shrink-0 border-r border-apple-border bg-apple-card flex flex-col overflow-hidden select-none">

          {/* Tab switcher */}
          <div className="flex shrink-0 p-2 border-b border-apple-border bg-foreground/[0.005]">
            <div className="flex bg-foreground/[0.04] border border-apple-border rounded-xl p-0.5 w-full shadow-sm">
              {(["elements", "media", "paste", "style"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-1.5 text-[10px] font-bold capitalize tracking-wide rounded-lg transition-all cursor-pointer ${
                    activeTab === tab
                      ? "bg-apple-card text-foreground shadow-sm border border-apple-border/50"
                      : "text-foreground/50 hover:text-foreground"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* ── ELEMENTS ── */}
          {activeTab === "elements" && (
            <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
              <p className="text-[9px] font-bold text-foreground/40 uppercase tracking-wider ml-0.5">Drag blocks onto the canvas</p>
              <div className="grid grid-cols-2 gap-2.5">
                {BLOCKS.map((block) => {
                  const Icon = block.icon;
                  return (
                    <div
                      key={block.type}
                      draggable 
                      onDragStart={(e) => startDrag(e, block.html)}
                      onDragEnd={endDrag}
                      title={`Drag "${block.label}" to the email canvas`}
                      className="group flex flex-col items-center gap-2 py-3 px-2 bg-foreground/[0.03] hover:bg-foreground/[0.05] border border-apple-border hover:border-apple-blue/50 rounded-xl cursor-grab active:cursor-grabbing active:scale-95 transition-all select-none"
                    >
                      <div className="w-8 h-8 rounded-lg bg-apple-card border border-apple-border flex items-center justify-center group-hover:scale-105 transition-transform">
                        <Icon className="w-4.5 h-4.5 text-foreground/70 group-hover:text-apple-blue transition-colors" />
                      </div>
                      <span className="text-[10px] font-semibold text-foreground/60 group-hover:text-foreground transition-colors">{block.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── PASTE HTML ── */}
          {activeTab === "paste" && (
            <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col p-4 gap-4">
              <div className="space-y-0.5">
                <p className="text-[9px] font-bold text-foreground/45 uppercase tracking-wider ml-0.5">Paste HTML Email</p>
                <p className="text-[10px] text-foreground/40 leading-relaxed font-medium">Paste a complete HTML email body code directly.</p>
              </div>
              <textarea
                value={pasteHtml}
                onChange={(e) => setPasteHtml(e.target.value)}
                placeholder={`<!DOCTYPE html>\n<html>\n  <head>\n    <style>/* styles */</style>\n  </head>\n  <body>\n    <p>Hello!</p>\n  </body>\n</html>`}
                spellCheck={false}
                className="flex-1 min-h-[260px] bg-apple-input-bg border border-apple-input-border text-[11px] font-mono text-foreground placeholder:text-foreground/30 rounded-xl px-3 py-2.5 focus:outline-none focus:bg-background focus:border-apple-blue focus:ring-4 focus:ring-apple-blue/15 resize-none transition-all"
              />
              <div className="flex flex-col gap-2 pt-1 border-t border-apple-border/50">
                <Button
                  onClick={() => applyPastedHtml(true)}
                  disabled={!pasteHtml.trim()}
                  size="sm"
                  className="w-full text-xs font-semibold py-2 shadow-sm"
                >
                  Replace Canvas Code
                </Button>
                <Button
                  onClick={() => applyPastedHtml(false)}
                  disabled={!pasteHtml.trim()}
                  variant="outline"
                  size="sm"
                  className="w-full text-xs font-semibold py-2"
                >
                  Append to Existing
                </Button>
                <button
                  onClick={() => { setPasteHtml(""); setForm((f) => ({ ...f, html: "" })); clearSelection(); }}
                  className="text-[10px] text-foreground/40 hover:text-red-500 font-semibold transition-colors py-1 cursor-pointer"
                >
                  Clear Canvas
                </button>
              </div>
            </div>
          )}

          {/* ── MEDIA ── */}
          {activeTab === "media" && (
            <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col">
              <div className="p-4 border-b border-apple-border bg-foreground/[0.005] shrink-0 space-y-3.5">
                <div>
                  <Button
                    onClick={() => logoInputRef.current?.click()}
                    disabled={logoUploading}
                    className="w-full text-xs font-bold py-2 bg-emerald-500 hover:bg-emerald-600 shadow-md shadow-emerald-500/10 text-white"
                  >
                    {logoUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Star className="w-3.5 h-3.5" />}
                    {logoUploading ? "Setting Logo…" : "Auto-Set Top Logo"}
                  </Button>
                  <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                  <p className="text-[9px] text-foreground/45 text-center font-medium mt-2">Uploads & centers logo at the very top</p>
                </div>
                <div className="border-t border-apple-border/50 pt-3">
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    variant="outline"
                    className="w-full text-xs font-semibold py-2"
                  >
                    {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    {uploading ? "Uploading…" : "Upload Brand Image"}
                  </Button>
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
                  <p className="text-[9px] text-foreground/40 text-center font-medium mt-2">Drag brand images onto canvas to insert</p>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto no-scrollbar p-4">
                {assetsLoading ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 className="w-5 h-5 animate-spin text-apple-blue" />
                  </div>
                ) : assets.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-2.5 py-12 text-center text-foreground/40">
                    <ImagePlus className="w-8 h-8 text-foreground/20" />
                    <p className="text-[10px] leading-relaxed font-semibold">Brand Library Empty</p>
                    <p className="text-[9px] leading-relaxed font-medium">Upload images to drag them into your emails.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5 animate-fade-in">
                    {assets.map((asset) => (
                      <div
                        key={asset.id}
                        draggable
                        onDragStart={(e) => startDrag(e, `<img src="${asset.url}" alt="${asset.name}" style="width:100%;max-width:100%;height:auto;display:block;" />`)}
                        onDragEnd={endDrag}
                        className="group relative aspect-square rounded-xl overflow-hidden bg-foreground/[0.02] cursor-grab active:cursor-grabbing border border-apple-border hover:border-apple-blue transition-all"
                        title={`Drag to insert: ${asset.name}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={asset.url} alt={asset.name} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => deleteAsset(asset.id)}
                            className="p-1.5 rounded-lg bg-red-500/90 hover:bg-red-500 text-white transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── STYLE ── */}
          {activeTab === "style" && (
            <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col p-4 gap-4 animate-fade-in">
              <div className="space-y-0.5">
                <p className="text-[9px] font-bold text-foreground/45 uppercase tracking-wider ml-0.5">Canvas Styling</p>
                <p className="text-[10px] text-foreground/40 leading-relaxed font-medium">Customize the layout, colors, and boundaries of your email template.</p>
              </div>

              {/* Email Alignment */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-semibold text-foreground/70 ml-0.5">Email Alignment</label>
                <div className="flex bg-foreground/[0.04] border border-apple-border rounded-xl p-0.5 w-full">
                  {(["center", "left"] as const).map((align) => (
                    <button key={align} onClick={() => updateEmailAlign(align)}
                      className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold capitalize transition-all cursor-pointer ${
                        emailAlign === align ? "bg-apple-card text-foreground shadow-sm border border-apple-border/50" : "text-foreground/50 hover:text-foreground"
                      }`}>
                      {align}
                    </button>
                  ))}
                </div>
              </div>

              {/* Canvas Padding */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-[10px] font-semibold text-foreground/70 px-0.5">
                  <label>Canvas Padding</label>
                  <span className="font-mono text-foreground/45">{canvasPadding}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="60"
                  value={canvasPadding}
                  onChange={(e) => updateCanvasPadding(Number(e.target.value))}
                  className="w-full accent-orange-500 cursor-pointer h-1 rounded-lg bg-foreground/[0.08] appearance-none"
                />
              </div>

              {/* Outer Background Color */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-semibold text-foreground/70 ml-0.5">Outer Background</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={outerBg}
                    onChange={(e) => updateOuterBg(e.target.value)}
                    className="w-8 h-8 rounded-lg border border-apple-border bg-transparent cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={outerBg}
                    onChange={(e) => updateOuterBg(e.target.value)}
                    className="flex-1 bg-apple-input-bg border border-apple-input-border text-[11px] font-mono uppercase text-foreground rounded-lg px-2.5 py-1.5 focus:outline-none focus:bg-background focus:border-apple-blue transition-all"
                  />
                </div>
                {/* Presets */}
                <div className="flex gap-1.5 mt-1 ml-0.5">
                  {["#f4f4f5", "#ffffff", "#18181b", "#eaeaea"].map((preset) => (
                    <button key={preset} onClick={() => updateOuterBg(preset)}
                      style={{ backgroundColor: preset }}
                      className="w-4.5 h-4.5 rounded-full border border-apple-border/80 hover:scale-110 active:scale-95 transition-all cursor-pointer shadow-sm"
                      title={preset}
                    />
                  ))}
                </div>
              </div>

              {/* Inner Background Color */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-semibold text-foreground/70 ml-0.5">Inner Background</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={innerBg}
                    onChange={(e) => updateInnerBg(e.target.value)}
                    className="w-8 h-8 rounded-lg border border-apple-border bg-transparent cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={innerBg}
                    onChange={(e) => updateInnerBg(e.target.value)}
                    className="flex-1 bg-apple-input-bg border border-apple-input-border text-[11px] font-mono uppercase text-foreground rounded-lg px-2.5 py-1.5 focus:outline-none focus:bg-background focus:border-apple-blue transition-all"
                  />
                </div>
                {/* Presets */}
                <div className="flex gap-1.5 mt-1 ml-0.5">
                  {["#ffffff", "#fafafa", "#18181b", "#f97316"].map((preset) => (
                    <button key={preset} onClick={() => updateInnerBg(preset)}
                      style={{ backgroundColor: preset }}
                      className="w-4.5 h-4.5 rounded-full border border-apple-border/80 hover:scale-110 active:scale-95 transition-all cursor-pointer shadow-sm"
                      title={preset}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ EMAIL CANVAS ━━━━━━━━━━━━━━━━━━ */}
        <div className="flex-1 flex flex-col overflow-hidden bg-foreground/[0.02] dark:bg-zinc-950/20 relative">
          
          {/* Ambient background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-[var(--apple-glow)] rounded-full blur-[110px] pointer-events-none -z-10" />

          {/* Chrome browser simulator top bar */}
          <div className="shrink-0 flex items-center justify-between px-5 py-3 border-b border-apple-border bg-apple-card shadow-sm select-none">
            <div className="flex items-center gap-4 flex-1 min-w-0 pr-4">
              <div className="flex gap-1.5 shrink-0">
                <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
                <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
                <div className="w-3 h-3 rounded-full bg-[#28c840]" />
              </div>
              <div className="flex-1 bg-foreground/[0.04] border border-apple-border rounded-xl px-3.5 py-1 text-[11px] font-semibold text-foreground/50 truncate">
                {form.subject ? `📧 ${form.subject}` : "Email Preview Simulator — drag elements or paste HTML from the left panel"}
              </div>
            </div>
            
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => setShowSource((v) => !v)}
                className={`flex items-center gap-1.5 text-[10px] px-3 py-1.5 rounded-xl font-bold border transition-all cursor-pointer ${
                  showSource
                    ? "bg-apple-blue/15 text-apple-blue border-apple-blue/20"
                    : "text-foreground/50 hover:text-foreground border-apple-border hover:bg-foreground/[0.04]"
                }`}
              >
                <Code2 className="w-3.5 h-3.5" /> HTML Source
              </button>
              
              <div className="flex bg-foreground/[0.04] border border-apple-border rounded-xl p-0.5">
                {(["desktop", "mobile"] as const).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDevice(d)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                      device === d
                        ? "bg-apple-card text-apple-blue shadow-sm border border-apple-border/50"
                        : "text-foreground/50 hover:text-foreground"
                    }`}
                  >
                    {d === "desktop" ? <Monitor className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
                    <span className="capitalize">{d}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action bar selection details or hints */}
          <div className="shrink-0 flex items-center gap-2 px-5 py-2 bg-apple-card border-b border-apple-border select-none">
            <MousePointerClick className="w-3.5 h-3.5 text-foreground/30 shrink-0" />
            {selectedEl ? (
              <div className="flex items-center gap-4 flex-1 min-w-0 animate-fade-in">
                <div className="flex items-center gap-2.5">
                  <span className="text-[10px] text-apple-blue font-bold uppercase tracking-wider bg-apple-blue/15 border border-apple-blue/20 px-2.5 py-0.5 rounded-full whitespace-nowrap">
                    &lt;{selectedEl.tagName.toLowerCase()}&gt; Selected
                  </span>
                  <button
                    onClick={deleteSelectedEl}
                    className="flex items-center gap-1 px-3 py-1 bg-red-500 text-white text-[10px] font-bold rounded-xl transition-all cursor-pointer active:scale-95"
                  >
                    <Trash2 className="w-3 h-3" /> Delete Block
                  </button>
                  <button
                    onClick={clearSelection}
                    className="text-foreground/40 hover:text-foreground text-[10px] font-semibold transition-colors shrink-0 cursor-pointer ml-1"
                  >
                    Cancel Selection
                  </button>
                  <button
                    onClick={toggleFreePosition}
                    className={`flex items-center gap-1.5 px-3 py-1 text-[10px] font-bold rounded-xl transition-all cursor-pointer active:scale-95 border ${
                      isFreePos
                        ? "bg-orange-500/15 text-orange-500 border-orange-500/25 shadow-sm"
                        : "bg-apple-card text-foreground/50 border-apple-border hover:text-foreground hover:bg-foreground/[0.04]"
                    }`}
                    title="Toggle Canva free dragging mode"
                  >
                    ✨ Canva Mode: {isFreePos ? "ON" : "OFF"}
                  </button>
                </div>

                {findImage(selectedEl) && (
                  <div className="flex items-center gap-3.5 bg-foreground/[0.04] px-4 py-1.5 rounded-xl border border-apple-border shrink-0">
                    <span className="text-[10px] font-bold text-foreground/60 whitespace-nowrap">Width: {imgWidth}px</span>
                    <input
                      type="range"
                      min="50"
                      max="600"
                      value={imgWidth}
                      onChange={(e) => changeImageWidth(Number(e.target.value))}
                      className="w-28 accent-apple-blue cursor-pointer h-1 rounded-lg bg-foreground/[0.1] appearance-none"
                    />
                  </div>
                )}
              </div>
            ) : (
              <p className="text-[10px] text-foreground/40 font-medium">
                {form.html
                  ? "💡 Pro-Tip: Click any element inside the canvas to select, delete, or resize it."
                  : "💡 Drag elements from the left panel or paste existing HTML to compile email."}
              </p>
            )}
            <div className="ml-auto text-[9px] text-foreground/30 font-semibold tracking-wider uppercase shrink-0">
              {form.html ? `${form.html.length} characters` : ""}
            </div>
          </div>

          {/* ── Canvas scroll area ── */}
          <div className="flex-1 overflow-auto p-8 flex justify-center items-start relative no-scrollbar">
            {/* ── DESKTOP ── */}
            <div
              style={{ display: device === "desktop" ? "flex" : "none" }}
              className="justify-center min-h-full w-full"
            >
              <div style={{ width: "100%", maxWidth: EMAIL_W }}>
                {/* Drop-target wrapper + iframe */}
                <div
                  className={`relative transition-all duration-300 rounded-2xl shadow-lg border ${
                    dragOver
                      ? "border-apple-blue ring-4 ring-apple-blue/15 scale-[0.99]"
                      : "border-apple-border"
                  }`}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOver(false);
                  }}
                  onDrop={handleDrop}
                >
                  <iframe
                    ref={iframeRef}
                    style={{ 
                      width: "100%", minHeight: 480, border: "none", display: "block"
                    }}
                    className="rounded-2xl"
                    sandbox="allow-same-origin"
                    title="Email canvas"
                    onLoad={handleIframeLoad}
                  />
                </div>
                <p className="text-center text-[10px] font-semibold text-foreground/30 uppercase tracking-wider mt-4">600px — Standard desktop viewport</p>
              </div>
            </div>

            {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━ MOBILE PREVIEW ━━━━━━━━━━━━━━━━ */}
            {device === "mobile" && (() => {
              const scaledH = Math.max(440) * MOBILE_SCALE + 200;
              return (
                <div className="flex items-start justify-center min-h-full w-full animate-fade-in">
                  <div style={{ width: 390 }}>
                    <div
                      className="rounded-[40px] overflow-hidden border-[10px] border-zinc-800 dark:border-zinc-900 shadow-xl"
                      style={{
                        background: "var(--apple-card)",
                      }}
                    >
                      {/* Status bar */}
                      <div className="flex items-center justify-between px-5 pt-3 pb-1 bg-black">
                        <span className="text-[11px] font-semibold text-white tabular-nums">9:41</span>
                        <div className="w-[84px] h-[26px] bg-black rounded-full border border-zinc-800 flex items-center justify-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                          <div className="w-[14px] h-[14px] rounded-full border border-zinc-700" />
                        </div>
                        <div className="flex items-center gap-1">
                          {[3, 5, 7, 9].map((h, i) => (
                            <div key={i} className="w-[3px] rounded-sm bg-white" style={{ height: h }} />
                          ))}
                          <div className="ml-1 w-[18px] h-[10px] rounded-[3px] border border-white/50 relative">
                            <div className="absolute inset-[2px] bg-white rounded-sm" />
                            <div className="absolute right-[-3px] top-[3px] w-[2px] h-[4px] bg-white/50 rounded-r-sm" />
                          </div>
                        </div>
                      </div>
                      {/* Email app chrome */}
                      <div className="flex items-center gap-2 px-4 py-2 bg-foreground/[0.04] border-b border-apple-border">
                        <div className="w-5 h-5 rounded-full bg-apple-blue flex items-center justify-center shrink-0">
                          <span className="text-[8px] font-bold text-white">@</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] font-semibold text-foreground truncate">{form.subject || "Email Preview"}</p>
                          <p className="text-[9px] text-foreground/45 font-medium truncate">{form.fromName || "Quick Send"}</p>
                        </div>
                      </div>
                      {/* Scaled email body via iframe */}
                      <div style={{ overflow: "hidden", height: scaledH, background: "white" }}>
                        {form.html ? (
                          <iframe
                            srcDoc={form.html}
                            style={{
                              width: EMAIL_W,
                              height: EMAIL_W * 1.5,
                              border: "none",
                              transform: `scale(${MOBILE_SCALE})`,
                              transformOrigin: "top left",
                            }}
                            sandbox="allow-same-origin"
                            title="Mobile email preview"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full text-center text-foreground/20 select-none px-6">
                            <div>
                              <ImagePlus className="w-8 h-8 mx-auto mb-2 text-foreground/15" />
                              <p className="text-xs font-semibold">Start composing to see preview</p>
                            </div>
                          </div>
                        )}
                      </div>
                      {/* Home indicator */}
                      <div className="flex items-center justify-center py-2 bg-white">
                        <div className="w-28 h-1 bg-zinc-300 rounded-full" />
                      </div>
                    </div>
                    <p className="text-center text-[10px] font-semibold text-foreground/30 uppercase tracking-wider mt-4">iPhone — scaled mobile viewport</p>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* ── HTML source panel (slide-up) ── */}
          {showSource && (
            <div className="shrink-0 h-52 border-t border-apple-border flex flex-col bg-apple-card animate-slide-up z-20">
              <div className="flex items-center justify-between px-5 py-3 border-b border-apple-border shrink-0 bg-foreground/[0.005]">
                <span className="text-[10px] font-bold text-foreground/45 uppercase tracking-wider ml-0.5">HTML Source Code</span>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] text-foreground/40 font-mono">{form.html.length} chars</span>
                  <button
                    onClick={() => setShowSource(false)}
                    className="text-foreground/40 hover:text-foreground text-xs font-bold leading-none transition-colors cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </div>
              <textarea
                ref={textareaRef}
                value={form.html}
                onChange={(e) => setForm((f) => ({ ...f, html: e.target.value }))}
                className="flex-1 px-5 py-4.5 bg-transparent text-xs font-mono text-foreground placeholder:text-foreground/20 focus:outline-none resize-none no-scrollbar"
                placeholder="Paste or edit HTML here…"
                spellCheck={false}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
