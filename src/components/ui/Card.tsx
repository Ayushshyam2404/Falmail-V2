import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  hoverable?: boolean;
}

export function Card({ children, className, hoverable = false }: CardProps) {
  return (
    <div
      className={cn(
        "bg-apple-card border border-apple-border rounded-2xl shadow-sm transition-all duration-300",
        hoverable && "hover:shadow-md hover:border-apple-border-strong hover:scale-[1.005] cursor-pointer",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("px-6 py-5 border-b border-apple-border flex flex-col gap-1", className)}>
      {children}
    </div>
  );
}

export function CardBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("px-6 py-5 text-foreground/90", className)}>{children}</div>;
}
