import { cn, statusColor } from "@/lib/utils";

interface BadgeProps {
  status?: string;
  children: React.ReactNode;
  className?: string;
}

export function Badge({ status, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 text-[11px] font-semibold rounded-full border tracking-wide whitespace-nowrap",
        status ? statusColor(status) : "bg-foreground/[0.06] text-foreground/80 border-apple-border",
        className
      )}
    >
      {children}
    </span>
  );
}
