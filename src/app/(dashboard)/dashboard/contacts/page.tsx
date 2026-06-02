/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import { Plus, Upload, Users, ChevronRight, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import type { ContactList, Contact } from "@/types";

export default function ContactsPage() {
  const [lists, setLists] = useState<ContactList[]>([]);
  const [selectedList, setSelectedList] = useState<ContactList | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [createListOpen, setCreateListOpen] = useState(false);
  const [addContactOpen, setAddContactOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [listName, setListName] = useState("");
  const [contactForm, setContactForm] = useState({ email: "", firstName: "", lastName: "", company: "" });
  const [csvText, setCsvText] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadLists() {
    const data = await fetch("/api/contacts").then((r) => r.json());
    setLists(data);
    setLoading(false);
  }

  async function loadContacts(listId: string) {
    const data = await fetch(`/api/contacts/${listId}`).then((r) => r.json());
    setContacts(data.contacts ?? []);
    setTotal(data.total ?? 0);
  }

  useEffect(() => { loadLists(); }, []);

  async function handleSelectList(list: ContactList) {
    setSelectedList(list);
    await loadContacts(list.id);
  }

  async function handleCreateList() {
    if (!listName) { toast.error("Name required"); return; }
    setSaving(true);
    const res = await fetch("/api/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: listName }),
    });
    setSaving(false);
    if (res.ok) {
      toast.success("List created!");
      setCreateListOpen(false);
      setListName("");
      loadLists();
    } else {
      const d = await res.json();
      toast.error(d.error);
    }
  }

  async function handleAddContact() {
    if (!selectedList) return;
    if (!contactForm.email) { toast.error("Email required"); return; }
    setSaving(true);
    const res = await fetch(`/api/contacts/${selectedList.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contactForm),
    });
    setSaving(false);
    if (res.ok) {
      toast.success("Contact added!");
      setAddContactOpen(false);
      setContactForm({ email: "", firstName: "", lastName: "", company: "" });
      loadContacts(selectedList.id);
      loadLists();
    } else {
      const d = await res.json();
      toast.error(d.error);
    }
  }

  async function handleImport() {
    if (!selectedList || !csvText.trim()) { toast.error("Paste CSV data first"); return; }
    setSaving(true);
    const res = await fetch(`/api/contacts/${selectedList.id}/import`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csv: csvText }),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      toast.success(`Imported ${data.imported} contacts (${data.skipped} skipped)`);
      setImportOpen(false);
      setCsvText("");
      loadContacts(selectedList.id);
      loadLists();
    } else {
      toast.error(data.error);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Contacts"
        subtitle="Manage your contact lists"
        actions={
          <Button onClick={() => setCreateListOpen(true)} className="shadow-md">
            <Plus className="w-4 h-4" /> New List
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lists Panel */}
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-foreground/40 ml-1">Contact Lists</p>
          {loading ? (
            <div className="flex items-center justify-center h-24">
              <div className="w-6 h-6 border-4 border-apple-orange border-t-transparent rounded-full animate-spin" />
            </div>
          ) : lists.length === 0 ? (
            <Card>
              <CardBody className="text-center text-foreground/40 font-medium text-sm py-10">
                No lists yet. Create one!
              </CardBody>
            </Card>
          ) : (
            <div className="flex flex-col gap-2">
              {lists.map((l) => {
                const isSelected = selectedList?.id === l.id;
                return (
                  <button
                    key={l.id}
                    onClick={() => handleSelectList(l)}
                    className={`w-full flex items-center justify-between p-4 border text-left transition-all duration-200 rounded-xl active:scale-[0.99] select-none ${
                      isSelected
                        ? "bg-apple-blue text-white border-apple-blue shadow-sm shadow-apple-blue/15"
                        : "bg-apple-card text-foreground border-apple-border hover:bg-foreground/[0.03]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isSelected ? 'bg-white/20' : 'bg-foreground/[0.05]'}`}>
                        <Users className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-apple-orange'}`} />
                      </div>
                      <div>
                        <p className="font-semibold text-[14px] leading-tight">{l.name}</p>
                        <p className={`text-xs mt-0.5 ${isSelected ? "text-white/80" : "text-foreground/40 font-medium"}`}>
                          {l._count?.contacts ?? 0} contacts
                        </p>
                      </div>
                    </div>
                    <ChevronRight className={`w-4 h-4 ${isSelected ? "text-white" : "text-foreground/30"}`} />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Contacts Table Container */}
        <div className="lg:col-span-2 space-y-3">
          {selectedList ? (
            <>
              <div className="flex items-center justify-between ml-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-foreground/45">
                  {selectedList.name} — {total} contacts
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setImportOpen(true)}>
                    <Upload className="w-3.5 h-3.5" /> Import CSV
                  </Button>
                  <Button size="sm" onClick={() => setAddContactOpen(true)}>
                    <Plus className="w-3.5 h-3.5" /> Add Contact
                  </Button>
                </div>
              </div>
              <Card className="overflow-hidden">
                <div className="overflow-x-auto no-scrollbar">
                  {contacts.length === 0 ? (
                    <div className="p-16 text-center text-foreground/40 font-medium">No contacts in this list.</div>
                  ) : (
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-foreground/[0.02] border-b border-apple-border text-foreground/60 text-xs font-semibold tracking-tight">
                          <th className="text-left px-5 py-3.5">Email</th>
                          <th className="text-left px-5 py-3.5">Name</th>
                          <th className="text-left px-5 py-3.5">Company</th>
                          <th className="text-left px-5 py-3.5">Status</th>
                          <th className="text-left px-5 py-3.5">Added</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-apple-border">
                        {contacts.map((c) => (
                          <tr key={c.id} className="hover:bg-foreground/[0.01] active:bg-foreground/[0.02] transition-colors">
                            <td className="px-5 py-4.5 font-medium text-foreground">{c.email}</td>
                            <td className="px-5 py-4.5 text-foreground/80">{[c.firstName, c.lastName].filter(Boolean).join(" ") || "—"}</td>
                            <td className="px-5 py-4.5 text-foreground/40 font-medium">{c.company || "—"}</td>
                            <td className="px-5 py-4.5">
                              {c.unsubscribed ? (
                                <Badge className="bg-red-500/10 text-red-500 border-red-500/15">Unsub</Badge>
                              ) : c.bounced ? (
                                <Badge className="bg-orange-500/10 text-orange-500 border-orange-500/15">Bounced</Badge>
                              ) : (
                                <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/15">Active</Badge>
                              )}
                            </td>
                            <td className="px-5 py-4.5 text-foreground/40 font-medium">{formatDate(c.createdAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </Card>
            </>
          ) : (
            <Card className="border-dashed border-apple-border-strong/50">
              <CardBody className="flex flex-col items-center justify-center h-72 text-foreground/40">
                <div className="w-14 h-14 bg-foreground/[0.04] border border-apple-border rounded-2xl flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-apple-orange" />
                </div>
                <p className="font-bold text-[15px] tracking-tight">Select a list to view contacts</p>
                <p className="text-xs text-foreground/45 mt-1 font-medium">Or create a new list to get started.</p>
              </CardBody>
            </Card>
          )}
        </div>
      </div>

      {/* Create List Modal */}
      <Modal open={createListOpen} onClose={() => setCreateListOpen(false)} title="New Contact List">
        <div className="flex flex-col gap-4">
          <Input
            label="List Name *"
            value={listName}
            onChange={(e) => setListName(e.target.value)}
            placeholder="e.g. Newsletter Subscribers"
            autoFocus
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-apple-border">
            <Button variant="secondary" onClick={() => setCreateListOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateList} loading={saving}>Create List</Button>
          </div>
        </div>
      </Modal>

      {/* Add Contact Modal */}
      <Modal open={addContactOpen} onClose={() => setAddContactOpen(false)} title="Add Contact">
        <div className="flex flex-col gap-4">
          <Input
            label="Email *"
            type="email"
            value={contactForm.email}
            onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
            placeholder="john@example.com"
            autoFocus
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="First Name"
              value={contactForm.firstName}
              onChange={(e) => setContactForm({ ...contactForm, firstName: e.target.value })}
              placeholder="John"
            />
            <Input
              label="Last Name"
              value={contactForm.lastName}
              onChange={(e) => setContactForm({ ...contactForm, lastName: e.target.value })}
              placeholder="Appleseed"
            />
          </div>
          <Input
            label="Company"
            value={contactForm.company}
            onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
            placeholder="Apple Inc."
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-apple-border">
            <Button variant="secondary" onClick={() => setAddContactOpen(false)}>Cancel</Button>
            <Button onClick={handleAddContact} loading={saving}>Add Contact</Button>
          </div>
        </div>
      </Modal>

      {/* Import CSV Modal */}
      <Modal open={importOpen} onClose={() => setImportOpen(false)} title="Import CSV" size="lg">
        <div className="flex flex-col gap-4">
          <div className="p-4 bg-apple-blue/5 border border-apple-blue/15 text-apple-blue text-xs rounded-xl flex gap-3 items-start leading-relaxed">
            <FileSpreadsheet className="w-5 h-5 shrink-0 text-apple-orange mt-0.5" />
            <div>
              <p className="font-semibold text-[13px] mb-0.5">CSV File Formatting</p>
              <p className="opacity-90">CSV data must have an <code>email</code> column heading. Optional columns include: <code>firstname</code>, <code>lastname</code>, <code>company</code>.</p>
            </div>
          </div>
          <Textarea
            label="Paste CSV Data"
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder="email,firstname,lastname&#10;john@example.com,John,Doe&#10;jane@example.com,Jane,Smith"
            className="min-h-[220px] font-mono text-xs"
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-apple-border">
            <Button variant="secondary" onClick={() => setImportOpen(false)}>Cancel</Button>
            <Button onClick={handleImport} loading={saving}>
              <Upload className="w-4 h-4" /> Import Contacts
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
