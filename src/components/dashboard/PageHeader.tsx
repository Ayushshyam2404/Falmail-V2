"use client";

import { ReactNode } from "react";

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-foreground tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-foreground/50 font-medium leading-relaxed">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-3 self-start sm:self-auto shrink-0">{actions}</div>}
    </div>
  );
}
