/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/utils";
import Link from "next/link";
import type { EmailLog } from "@/types";

type LogWithCampaign = EmailLog & {
  campaign?: { id: string; name: string; user?: { name: string } };
};

export default function HistoryPage() {
  const [logs, setLogs] = useState<LogWithCampaign[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  async function load(p: number) {
    setLoading(true);
    const res = await fetch(`/api/history?page=${p}`).then((r) => r.json());
    setLogs(res.logs ?? []);
    setTotal(res.total ?? 0);
    setLoading(false);
  }

  useEffect(() => { load(page); }, [page]);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="History"
        subtitle="Full email delivery log across all campaigns"
      />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto no-scrollbar">
          {loading ? (
            <div className="flex items-center justify-center min-h-[300px]">
              <div className="w-8 h-8 border-4 border-apple-orange border-t-transparent rounded-full animate-spin" />
            </div>
          ) : logs.length === 0 ? (
            <div className="p-16 text-center text-foreground/40 font-medium">No email history yet.</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-foreground/[0.02] border-b border-apple-border text-foreground/60 text-xs font-semibold tracking-tight">
                  <th className="text-left px-5 py-3.5">Recipient</th>
                  <th className="text-left px-5 py-3.5">Campaign</th>
                  <th className="text-left px-5 py-3.5">Sender</th>
                  <th className="text-left px-5 py-3.5">Status</th>
                  <th className="text-left px-5 py-3.5">Sent At</th>
                  <th className="text-left px-5 py-3.5">Opened</th>
                  <th className="text-left px-5 py-3.5">Error</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-apple-border">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-foreground/[0.01] active:bg-foreground/[0.02] transition-colors">
                    <td className="px-5 py-4 font-semibold text-foreground">{log.email}</td>
                    <td className="px-5 py-4">
                      {log.campaign ? (
                        <Link href={`/dashboard/campaigns/${log.campaign.id}`} className="text-apple-orange hover:text-apple-orange-hover font-semibold transition-colors">
                          {log.campaign.name}
                        </Link>
                      ) : (
                        <span className="text-foreground/30 font-medium">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      {log.campaign?.user ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-foreground/[0.03] border border-apple-border text-[11px] font-bold text-foreground/75">
                          {log.campaign.user.name}
                        </span>
                      ) : (
                        <span className="text-foreground/30 font-medium">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4"><Badge status={log.status}>{log.status}</Badge></td>
                    <td className="px-5 py-4 text-foreground/50 font-medium">{log.sentAt ? formatDateTime(log.sentAt) : "—"}</td>
                    <td className="px-5 py-4 text-foreground/50 font-medium">{log.openedAt ? formatDateTime(log.openedAt) : "—"}</td>
                    <td className="px-5 py-4 text-red-500 font-medium text-xs max-w-xs truncate">{log.error || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        
        {/* Pagination */}
        {!loading && total > 50 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-apple-border bg-foreground/[0.01]">
            <p className="text-xs text-foreground/45 font-medium">
              Showing {Math.min((page - 1) * 50 + 1, total)}–{Math.min(page * 50, total)} of {total}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="py-1.5 px-3 text-xs"
              >
                ← Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page * 50 >= total}
                onClick={() => setPage(page + 1)}
                className="py-1.5 px-3 text-xs"
              >
                Next →
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
