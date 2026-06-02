import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatNumber(n: number): string {
  return n.toLocaleString("en-US");
}

export function pct(part: number, total: number): string {
  if (total === 0) return "0%";
  return `${Math.round((part / total) * 100)}%`;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function truncate(s: string, len = 60): string {
  if (s.length <= len) return s;
  return s.slice(0, len) + "…";
}

export function statusColor(status: string): string {
  const map: Record<string, string> = {
    draft: "bg-[var(--status-draft-bg)] text-[var(--status-draft-text)] border border-[var(--status-draft-border)]",
    scheduled: "bg-[var(--status-scheduled-bg)] text-[var(--status-scheduled-text)] border border-[var(--status-scheduled-border)]",
    sending: "bg-[var(--status-sending-bg)] text-[var(--status-sending-text)] border border-[var(--status-sending-border)]",
    sent: "bg-[var(--status-sent-bg)] text-[var(--status-sent-text)] border border-[var(--status-sent-border)]",
    failed: "bg-[var(--status-failed-bg)] text-[var(--status-failed-text)] border border-[var(--status-failed-border)]",
    pending: "bg-[var(--status-draft-bg)] text-[var(--status-draft-text)] border border-[var(--status-draft-border)]",
    processing: "bg-[var(--status-sending-bg)] text-[var(--status-sending-text)] border border-[var(--status-sending-border)]",
  };
  return map[status] ?? "bg-[var(--status-draft-bg)] text-[var(--status-draft-text)] border border-[var(--status-draft-border)]";
}
