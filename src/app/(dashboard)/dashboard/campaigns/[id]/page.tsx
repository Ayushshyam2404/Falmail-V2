/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { formatDateTime, pct } from "@/lib/utils";
import { ArrowLeft, Send, Edit } from "lucide-react";
import { toast } from "sonner";
import type { Campaign, EmailLog } from "@/types";

export default function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  async function load() {
    const [c, l] = await Promise.all([
      fetch(`/api/campaigns/${id}`).then((r) => r.json()),
      fetch(`/api/campaigns/${id}/logs`).then((r) => r.json()),
    ]);
    setCampaign(c);
    setLogs(l.logs ?? []);
    setTotal(l.total ?? 0);
    setLoading(false);
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [id]);

  async function handleSend() {
    if (!campaign) return;
    if (!confirm(`Send campaign "${campaign.name}" now? This cannot be undone.`)) return;
    setSending(true);
    const res = await fetch(`/api/campaigns/${id}/send`, { method: "POST" });
    const data = await res.json();
    setSending(false);
    if (res.ok) { toast.success(data.message); load(); }
    else toast.error(data.error);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="w-8 h-8 border-4 border-apple-orange border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!campaign) return <p className="font-bold text-red-500">Campaign not found.</p>;

  return (
    <div className="space-y-6 animate-fade-in">
      <Link href="/dashboard/campaigns" className="inline-flex items-center gap-1.5 text-xs font-semibold text-apple-orange hover:text-apple-orange-hover transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Campaigns
      </Link>

      <PageHeader
        title={campaign.name}
        subtitle={`Subject Line: ${campaign.subject}`}
        actions={
          campaign.status === "draft" ? (
            <div className="flex gap-2">
              <Link href={`/dashboard/campaigns/${id}/edit`}>
                <Button variant="secondary" size="sm">
                  <Edit className="w-4 h-4" /> Edit Campaign
                </Button>
              </Link>
              <Button onClick={handleSend} loading={sending} size="sm" className="shadow-md">
                <Send className="w-4 h-4" /> Send Now
              </Button>
            </div>
          ) : (
            <Badge status={campaign.status} className="text-xs px-3 py-1 font-semibold">{campaign.status}</Badge>
          )
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Recipients", value: campaign.totalRecipients },
          { label: "Delivered", value: campaign.sentCount },
          { label: "Bounces/Failed", value: campaign.failedCount },
          { label: "Opened", value: `${campaign.openCount} (${pct(campaign.openCount, campaign.sentCount)})` },
        ].map((s) => (
          <Card key={s.label} hoverable className="active:scale-[0.99] transition-transform">
            <CardBody className="p-5 text-center">
              <p className="text-2xl font-bold text-foreground leading-none">{s.value}</p>
              <p className="text-[11px] font-semibold text-foreground/40 uppercase tracking-wider mt-2">{s.label}</p>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* Email Logs */}
      <Card className="overflow-hidden">
        <div className="px-6 py-5 border-b border-apple-border flex items-center justify-between">
          <h2 className="font-semibold text-foreground tracking-tight">Delivery Log</h2>
          <span className="text-xs text-foreground/45 font-medium">{total} recipients</span>
        </div>
        <div className="overflow-x-auto no-scrollbar">
          {logs.length === 0 ? (
            <div className="p-16 text-center text-foreground/40 font-medium">No logs yet.</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-foreground/[0.02] border-b border-apple-border text-foreground/60 text-xs font-semibold tracking-tight">
                  <th className="text-left px-5 py-3.5">Email Address</th>
                  <th className="text-left px-5 py-3.5">Status</th>
                  <th className="text-left px-5 py-3.5">Sent At</th>
                  <th className="text-left px-5 py-3.5">Opened At</th>
                  <th className="text-left px-5 py-3.5">Error Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-apple-border">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-foreground/[0.01] active:bg-foreground/[0.02] transition-colors">
                    <td className="px-5 py-4 font-semibold text-foreground">{log.email}</td>
                    <td className="px-5 py-4"><Badge status={log.status}>{log.status}</Badge></td>
                    <td className="px-5 py-4 text-foreground/50 font-medium">{log.sentAt ? formatDateTime(log.sentAt) : "—"}</td>
                    <td className="px-5 py-4 text-foreground/50 font-medium">{log.openedAt ? formatDateTime(log.openedAt) : "—"}</td>
                    <td className="px-5 py-4 text-red-500 font-semibold text-xs">{log.error || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
}
