"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useEffect } from "react";
import {
  LayoutDashboard,
  Megaphone,
  LayoutTemplate,
  Users,
  Image as ImageIcon,
  Settings,
  History,
  LogOut,
  Zap,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Sun,
  Moon,
} from "lucide-react";
import { useSidebar } from "./SidebarContext";
import { useTheme } from "../ui/ThemeContext";
import { FalconLogo } from "../ui/FalconLogo";

const navGroups = [
  {
    label: "Main",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Campaigns", href: "/dashboard/campaigns", icon: Megaphone },
      { label: "Templates", href: "/dashboard/templates", icon: LayoutTemplate },
    ],
  },
  {
    label: "Tools",
    items: [
      { label: "Quick Send", href: "/dashboard/quick-send", icon: Zap },
      { label: "Contacts", href: "/dashboard/contacts", icon: Users },
      { label: "History", href: "/dashboard/history", icon: History },
      { label: "Assets", href: "/dashboard/assets", icon: ImageIcon },
    ],
  },
  {
    label: "Config",
    items: [
      { label: "Settings", href: "/dashboard/settings", icon: Settings },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { collapsed, toggle } = useSidebar();
  const { theme, toggleTheme, mounted } = useTheme();

  // On mobile, if we navigate or mount, we probably want to close the sidebar.
  useEffect(() => {
    const isMobile = window.innerWidth < 768;
    if (isMobile && !collapsed) {
      toggle();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/me", { method: "POST" });
    window.location.href = "/login";
  }

  return (
    <>
      {/* Mobile Overlay */}
      {!collapsed && (
        <div
          className="fixed inset-0 bg-black/30 dark:bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity"
          onClick={toggle}
        />
      )}
      
      <aside
        className={cn(
          "fixed left-0 top-0 bottom-0 bg-apple-sidebar backdrop-blur-2xl text-foreground flex flex-col z-50 border-r border-apple-border transition-all duration-300 ease-in-out shadow-sm md:shadow-none",
          collapsed ? "-translate-x-full md:translate-x-0 md:w-[64px]" : "translate-x-0 w-64"
        )}
      >
        {/* Logo + toggle */}
        <div className={cn(
          "flex items-center border-b border-apple-border shrink-0 transition-all duration-300",
          collapsed ? "md:px-3 md:py-4 md:justify-center" : "px-6 py-5 gap-3 justify-between"
        )}>
          {/* Logo mark — always visible */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 bg-gradient-to-b from-foreground/[0.04] to-foreground/[0.08] dark:from-zinc-700 dark:to-zinc-900 border border-apple-border shadow-sm flex items-center justify-center rounded-xl shrink-0">
              <FalconLogo size={24} />
            </div>
            {/* Text — hidden when collapsed on desktop */}
            <div className={cn("overflow-hidden transition-all duration-300", collapsed ? "md:w-0 md:opacity-0" : "w-auto opacity-100")}>
              <p className="text-[18px] font-semibold tracking-tight leading-none text-foreground whitespace-nowrap">Falmail</p>
            </div>
          </div>

          {/* Close button for mobile */}
          <button
            onClick={toggle}
            className="md:hidden shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-foreground/50 hover:text-foreground hover:bg-foreground/[0.06] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Collapse toggle — only show when expanded on desktop */}
          {!collapsed && (
            <button
              onClick={toggle}
              title="Collapse sidebar"
              className="hidden md:flex shrink-0 w-8 h-8 items-center justify-center rounded-lg text-foreground/50 hover:text-foreground hover:bg-foreground/[0.06] transition-colors"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* When collapsed on desktop: show expand button below logo */}
        {collapsed && (
          <button
            onClick={toggle}
            title="Expand sidebar"
            className="hidden md:flex mx-auto mt-3 w-10 h-10 items-center justify-center rounded-lg text-foreground/50 hover:text-foreground hover:bg-foreground/[0.06] transition-colors"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}

        {/* Navigation */}
        <nav className="flex-1 py-4 overflow-y-auto overflow-x-hidden no-scrollbar">
          {navGroups.map((group) => (
            <div key={group.label} className="mb-4">
              {/* Group label */}
              <div className={cn("transition-all duration-300", collapsed ? "md:hidden" : "block")}>
                <p className="px-6 py-1.5 text-xs font-semibold text-foreground/40 uppercase tracking-wider">
                  {group.label}
                </p>
              </div>
              {collapsed && <div className="hidden md:block my-2 mx-4 h-px bg-apple-border" />}

              <div className="flex flex-col gap-0.5 px-3">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    pathname === item.href ||
                    (item.href !== "/dashboard" && pathname.startsWith(item.href + "/"));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "flex items-center gap-3 py-2 text-[14px] font-medium transition-all rounded-lg",
                        collapsed ? "md:px-2.5 md:justify-center" : "px-3",
                        active
                          ? "bg-apple-blue text-white shadow-sm shadow-apple-blue/15"
                          : "text-foreground/75 hover:text-foreground hover:bg-foreground/[0.04]"
                      )}
                    >
                      <Icon className={cn("w-4 h-4 shrink-0", active ? "text-white" : "text-foreground/60")} />
                      <span className={cn(collapsed ? "md:hidden" : "block")}>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer controls: theme toggle & logout */}
        <div className="p-4 border-t border-apple-border flex flex-col gap-1.5">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            title={collapsed ? (theme === "dark" ? "Light Mode" : "Dark Mode") : undefined}
            className={cn(
              "flex items-center gap-3 w-full py-2 text-sm font-medium text-foreground/70 hover:text-foreground hover:bg-foreground/[0.04] transition-colors rounded-lg",
              collapsed ? "md:px-2.5 md:justify-center" : "px-3"
            )}
          >
            {mounted && (theme === "dark" ? (
              <>
                <Sun className="w-4 h-4 text-amber-500 shrink-0" />
                <span className={cn(collapsed ? "md:hidden" : "block")}>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-500 shrink-0" />
                <span className={cn(collapsed ? "md:hidden" : "block")}>Dark Mode</span>
              </>
            ))}
          </button>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            title={collapsed ? "Sign Out" : undefined}
            className={cn(
              "flex items-center gap-3 w-full py-2 text-sm font-medium text-foreground/50 hover:text-red-500 hover:bg-red-500/5 transition-colors rounded-lg",
              collapsed ? "md:px-2.5 md:justify-center" : "px-3"
            )}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className={cn(collapsed ? "md:hidden" : "block")}>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
