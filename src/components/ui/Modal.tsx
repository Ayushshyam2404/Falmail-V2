"use client";

import { useEffect, useRef, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { Button } from "./Button";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

const sizes = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

export function Modal({ open, onClose, title, children, className, size = "md" }: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    // Lock body scroll
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handler);
      document.body.style.overflow = "unset";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4 animate-fade-in"
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div
        className={cn(
          "w-full bg-apple-card border border-apple-border rounded-2xl shadow-lg flex flex-col overflow-hidden max-h-[90vh] animate-modal",
          sizes[size],
          className
        )}
      >
        {/* Title / Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-apple-border">
          <h2 className="text-lg font-semibold text-foreground tracking-tight">
            {title || "Modal"}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="w-8 h-8 p-0 rounded-full hover:bg-foreground/[0.06] flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4 text-foreground/70 hover:text-foreground" />
          </Button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto max-h-full no-scrollbar flex-1">
          {children}
        </div>
      </div>
    </div>
  );
}
