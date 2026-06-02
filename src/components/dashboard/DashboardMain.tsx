"use client";

import { useSidebar } from "./SidebarContext";
import { Menu } from "lucide-react";
import { FalconLogo } from "../ui/FalconLogo";

export function DashboardMain({ children }: { children: React.ReactNode }) {
  const { collapsed, toggle } = useSidebar();

  return (
    <main
      className={`min-h-screen bg-background text-foreground transition-all duration-300 ease-in-out relative ${collapsed ? 'md:ml-[64px]' : 'md:ml-[256px]'}`}
    >
      {/* Ambient background glow typical of premium Apple marketing pages */}
      <div className="absolute top-0 left-0 w-full h-[320px] bg-[var(--apple-glow)] rounded-b-[120px] blur-[120px] pointer-events-none -z-10 transition-colors duration-500" />
      
      {/* Mobile Nav */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-apple-border bg-apple-blur-bg backdrop-blur-md sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-b from-foreground/[0.03] to-foreground/[0.07] border border-apple-border shadow-sm flex items-center justify-center rounded-lg">
            <FalconLogo size={18} />
          </div>
          <span className="font-semibold text-foreground tracking-tight text-lg">Falmail</span>
        </div>
        <button
          onClick={toggle}
          className="p-2 text-foreground/70 hover:text-foreground rounded-lg hover:bg-foreground/[0.06] transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      <div className="p-5 sm:p-7 md:p-9 max-w-7xl mx-auto animate-fade-in">{children}</div>
    </main>
  );
}
