"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Card, CardBody } from "@/components/ui/Card";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";
import type { Campaign, Template, ContactList } from "@/types";

export default function EditCampaignPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [lists, setLists] = useState<ContactList[]>([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    subject: "",
    previewText: "",
    fromName: "",
    fromEmail: "",
    templateId: "",
    listId: "",
  });

  useEffect(() => {
    Promise.all([
      fetch(`/api/campaigns/${id}`).then((r) => r.json()),
      fetch("/api/templates").then((r) => r.json()),
      fetch("/api/contacts").then((r) => r.json()),
    ]).then(([c, t, l]) => {
      setCampaign(c);
      setTemplates(t);
      setLists(l);
      setForm({
        name: c.name,
        subject: c.subject,
        previewText: c.previewText,
        fromName: c.fromName,
        fromEmail: c.fromEmail,
        templateId: c.templateId ?? "",
        listId: c.listId ?? "",
      });
    });
  }, [id]);

  async function handleSave() {
    setSaving(true);
    const res = await fetch(`/api/campaigns/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      toast.success("Campaign saved!");
      router.push(`/dashboard/campaigns/${id}`);
    } else {
      toast.error(data.error);
    }
  }

  if (!campaign) {
    return (
      <div className="flex items-center justify-center h-40">
        <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <Link href={`/dashboard/campaigns/${id}`} className="inline-flex items-center gap-1.5 text-sm font-bold mb-6 hover:underline">
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>

      <PageHeader
        title="Edit Campaign"
        actions={
          <Button onClick={handleSave} loading={saving}>
            <Save className="w-4 h-4" /> Save Changes
          </Button>
        }
      />

      <Card className="max-w-2xl">
        <CardBody className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Campaign Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              label="Subject *"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
          </div>
          <Input
            label="Preview Text"
            value={form.previewText}
            onChange={(e) => setForm({ ...form, previewText: e.target.value })}
            hint="Short text shown in email clients before opening"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="From Name"
              value={form.fromName}
              onChange={(e) => setForm({ ...form, fromName: e.target.value })}
            />
            <Input
              label="From Email"
              type="email"
              value={form.fromEmail}
              onChange={(e) => setForm({ ...form, fromEmail: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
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
                ...lists.map((l) => ({ value: l.id, label: `${l.name} (${l._count?.contacts ?? 0})` })),
              ]}
            />
          </div>
          {form.templateId && (
            <div>
              <Link href={`/builder/${form.templateId}`} target="_blank">
                <Button variant="outline" type="button">
                  Open Email Builder →
                </Button>
              </Link>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
