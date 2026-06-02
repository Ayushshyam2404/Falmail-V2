/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import Link from "next/link";
import { formatDate, pct, truncate } from "@/lib/utils";
import { Plus, Send, Edit, Trash2, Eye, Megaphone } from "lucide-react";
import { toast } from "sonner";
import type { Campaign, Template, ContactList } from "@/types";

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [lists, setLists] = useState<ContactList[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    name: "",
    subject: "",
    templateId: "",
    listId: "",
    fromName: "",
    fromEmail: "",
  });

  async function load() {
    const [c, t, l] = await Promise.all([
      fetch("/api/campaigns").then((r) => r.json()),
      fetch("/api/templates").then((r) => r.json()),
      fetch("/api/contacts").then((r) => r.json()),
    ]);
    setCampaigns(c);
    setTemplates(t);
    setLists(l);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleCreate() {
    if (!form.name || !form.subject) {
      toast.error("Name and subject are required.");
      return;
    }
    setCreating(true);
    const res = await fetch("/api/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setCreating(false);
    if (!res.ok) { toast.error(data.error); return; }
    toast.success("Campaign created!");
    setCreateOpen(false);
    setForm({ name: "", subject: "", templateId: "", listId: "", fromName: "", fromEmail: "" });
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this campaign?")) return;
    const res = await fetch(`/api/campaigns/${id}`, { method: "DELETE" });
    if (res.ok) { toast.success("Deleted"); load(); }
    else toast.error("Failed to delete");
  }

  async function handleSend(id: string, name: string) {
    if (!confirm(`Send campaign "${name}" now? This cannot be undone.`)) return;
    const res = await fetch(`/api/campaigns/${id}/send`, { method: "POST" });
    const data = await res.json();
    if (res.ok) { toast.success(data.message); load(); }
    else toast.error(data.error);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Campaigns"
        subtitle="Create and manage your email campaigns"
        actions={
          <Button onClick={() => setCreateOpen(true)} className="shadow-md">
            <Plus className="w-4 h-4" /> New Campaign
          </Button>
        }
      />

      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-4 border-apple-blue border-t-transparent rounded-full animate-spin" />
        </div>
      ) : campaigns.length === 0 ? (
        <Card className="border-dashed border-apple-border-strong/50">
          <div className="p-16 text-center flex flex-col items-center justify-center">
            <div className="w-14 h-14 bg-foreground/[0.04] border border-apple-border rounded-2xl flex items-center justify-center mb-4">
              <Megaphone className="w-6 h-6 text-apple-blue" />
            </div>
            <p className="text-lg font-bold text-foreground tracking-tight mb-1">No campaigns yet</p>
            <p className="text-xs text-foreground/45 font-medium mb-5">Create a campaign to send beautifully designed templates to your subscribers.</p>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="w-4 h-4" /> Create your first campaign
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-foreground/[0.02] border-b border-apple-border text-foreground/60 text-xs font-semibold tracking-tight">
                  <th className="text-left px-5 py-3.5">Campaign</th>
                  <th className="text-left px-5 py-3.5">Status</th>
                  <th className="text-left px-5 py-3.5">Sent</th>
                  <th className="text-left px-5 py-3.5">Open Rate</th>
                  <th className="text-left px-5 py-3.5">Date</th>
                  <th className="text-right px-5 py-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-apple-border">
                {campaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-foreground/[0.01] active:bg-foreground/[0.02] transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-foreground text-[14.5px] tracking-tight">{c.name}</p>
                        {(c as unknown as { user?: { name: string } }).user && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-foreground/[0.04] border border-apple-border text-[9px] font-bold text-foreground/50 tracking-wide uppercase">
                            By {(c as unknown as { user?: { name: string } }).user?.name}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-foreground/45 font-medium mt-0.5">{truncate(c.subject, 50)}</p>
                    </td>
                    <td className="px-5 py-4">
                      <Badge status={c.status}>{c.status}</Badge>
                    </td>
                    <td className="px-5 py-4 text-foreground/80 font-medium">
                      {c.sentCount}/{c.totalRecipients}
                      {c.failedCount > 0 && (
                        <span className="ml-1.5 text-red-500 font-semibold text-xs">({c.failedCount} failed)</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-foreground/80 font-semibold">{pct(c.openCount, c.sentCount)}</td>
                    <td className="px-5 py-4 text-foreground/45 font-medium">{formatDate(c.createdAt)}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/dashboard/campaigns/${c.id}`}>
                          <Button variant="outline" size="sm" className="text-xs font-semibold py-1.5">
                            <Eye className="w-3.5 h-3.5" /> View
                          </Button>
                        </Link>
                        {c.status === "draft" && (
                          <>
                            <Link href={`/dashboard/campaigns/${c.id}/edit`}>
                              <Button variant="secondary" size="sm" className="p-2">
                                <Edit className="w-3.5 h-3.5" />
                              </Button>
                            </Link>
                            <Button
                              variant="primary"
                              size="sm"
                              className="text-xs font-semibold py-1.5"
                              onClick={() => handleSend(c.id, c.name)}
                            >
                              <Send className="w-3.5 h-3.5" /> Send
                            </Button>
                          </>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(c.id)}
                          className="hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20 p-2"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Create Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New Campaign" size="lg">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Campaign Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. June Newsletter"
              autoFocus
            />
            <Input
              label="Email Subject Line *"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="e.g. Your June Update"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="From Name"
              value={form.fromName}
              onChange={(e) => setForm({ ...form, fromName: e.target.value })}
              placeholder="Your Company"
            />
            <Input
              label="From Email Address"
              type="email"
              value={form.fromEmail}
              onChange={(e) => setForm({ ...form, fromEmail: e.target.value })}
              placeholder="hello@yourcompany.com"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Template"
              value={form.templateId}
              onChange={(e) => setForm({ ...form, templateId: e.target.value })}
              options={[
                { value: "", label: "— Select template —" },
                ...templates.map((t) => ({ value: t.id, label: t.name })),
              ]}
            />
            <Select
              label="Contact List"
              value={form.listId}
              onChange={(e) => setForm({ ...form, listId: e.target.value })}
              options={[
                { value: "", label: "— Select list —" },
                ...lists.map((l) => ({ value: l.id, label: `${l.name} (${l._count?.contacts ?? 0} contacts)` })),
              ]}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-apple-border">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} loading={creating}>Create Campaign</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
