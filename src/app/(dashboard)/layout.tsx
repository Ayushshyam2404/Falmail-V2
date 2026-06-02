import type { Metadata } from "next";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { SidebarProvider } from "@/components/dashboard/SidebarContext";
import { Toaster } from "sonner";
import { DashboardMain } from "@/components/dashboard/DashboardMain";

export const metadata: Metadata = {
  title: "Falmail — Email Marketing Platform",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="min-h-screen bg-black selection:bg-apple-blue/30">
        <Sidebar />
        <DashboardMain>{children}</DashboardMain>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#1d1d1f",
              color: "#f5f5f7",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 12,
              fontWeight: 500,
            },
          }}
        />
      </div>
    </SidebarProvider>
  );
}
