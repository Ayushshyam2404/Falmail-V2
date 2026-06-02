"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { formatDate, formatNumber, truncate } from "@/lib/utils";
import { Send, FileText, Users, TrendingUp, ArrowRight } from "lucide-react";
import type { DashboardStats } from "@/types";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useTheme } from "@/components/ui/ThemeContext";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-apple-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Campaigns",
      value: formatNumber(stats?.totalCampaigns ?? 0),
      icon: FileText,
      color: "text-foreground dark:text-zinc-200",
      iconBg: "bg-foreground/[0.06] dark:bg-white/10",
    },
    {
      label: "Total Contacts",
      value: formatNumber(stats?.totalContacts ?? 0),
      icon: Users,
      color: "text-apple-blue",
      iconBg: "bg-apple-blue/10",
    },
    {
      label: "Emails Sent",
      value: formatNumber(stats?.totalSent ?? 0),
      icon: Send,
      color: "text-emerald-500 dark:text-emerald-400",
      iconBg: "bg-emerald-500/10",
    },
    {
      label: "Open Rate",
      value: `${stats?.openRate ?? 0}%`,
      icon: TrendingUp,
      color: "text-purple-500 dark:text-purple-400",
      iconBg: "bg-purple-500/10",
    },
  ];

  const chartData = stats?.recentCampaigns
    .slice()
    .reverse()
    .map((c) => ({
      name: truncate(c.name, 14),
      Sent: c.sentCount,
      Failed: c.failedCount,
      Opens: c.openCount,
    }));

  const isDark = theme === "dark";

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your email marketing activity."
      />

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} hoverable className="active:scale-[0.99] transition-transform">
              <CardBody className="flex items-center gap-5 p-6">
                <div className={`w-12 h-12 flex items-center justify-center rounded-2xl ${s.iconBg} shrink-0`}>
                  <Icon className={`w-5.5 h-5.5 ${s.color}`} />
                </div>
                <div className="space-y-1">
                  <p className="text-[28px] font-bold tracking-tight text-foreground leading-none">{s.value}</p>
                  <p className="text-xs font-semibold text-foreground/40 uppercase tracking-wider">{s.label}</p>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <Card className="lg:col-span-2">
          <div className="px-6 py-5 border-b border-apple-border flex items-center justify-between">
            <h2 className="font-semibold text-foreground tracking-tight">Campaign Performance</h2>
            <div className="flex items-center gap-4 text-xs font-medium text-foreground/50">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-apple-blue" />
                <span>Sent</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#34c759]" />
                <span>Opens</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ff3b30]" />
                <span>Failed</span>
              </div>
            </div>
          </div>
          <CardBody className="pt-6">
            {chartData && chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData} barSize={12}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: isDark ? "#8e8e93" : "#86868b", fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                    dy={10}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: isDark ? "#8e8e93" : "#86868b", fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                    dx={-10}
                  />
                  <Tooltip
                    cursor={{ fill: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)" }}
                    contentStyle={{
                      background: isDark ? "#1c1c1e" : "#ffffff",
                      border: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}`,
                      borderRadius: 12,
                      fontWeight: 500,
                      fontSize: 13,
                      color: isDark ? "#f5f5f7" : "#1d1d1f",
                      boxShadow: isDark ? "0 10px 30px rgba(0,0,0,0.5)" : "0 10px 30px rgba(0,0,0,0.05)",
                    }}
                  />
                  <Bar dataKey="Sent" fill="#f97316" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Opens" fill="#34c759" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Failed" fill="#ff3b30" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-48 text-foreground/40 text-sm font-medium">
                No campaign data yet
              </div>
            )}
          </CardBody>
        </Card>

        {/* Recent Campaigns */}
        <Card>
          <div className="px-6 py-5 border-b border-apple-border flex items-center justify-between">
            <h2 className="font-semibold text-foreground tracking-tight">Recent Campaigns</h2>
            <Link href="/dashboard/campaigns" className="text-xs font-semibold text-apple-blue hover:text-apple-blue-hover flex items-center gap-1 transition-colors">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <CardBody className="p-0">
            {stats?.recentCampaigns.length === 0 ? (
              <div className="p-6 text-foreground/40 text-sm font-medium">No campaigns yet.</div>
            ) : (
              <ul className="divide-y divide-apple-border">
                {stats?.recentCampaigns.map((c) => (
                  <li key={c.id}>
                    <Link
                      href={`/dashboard/campaigns`}
                      className="flex items-center justify-between px-6 py-4.5 hover:bg-foreground/[0.015] active:bg-foreground/[0.03] transition-colors"
                    >
                      <div className="min-w-0 pr-3">
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="text-[14px] font-semibold text-foreground truncate">{c.name}</p>
                          {(c as unknown as { user?: { name: string } }).user && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-foreground/[0.04] border border-apple-border text-[8px] font-bold text-foreground/50 tracking-wide uppercase">
                              By {(c as unknown as { user?: { name: string } }).user?.name}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-foreground/45 font-medium">{formatDate(c.createdAt)}</p>
                      </div>
                      <Badge status={c.status}>{c.status}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
