"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { toast } from "sonner";
import { Save, CheckCircle2, UserPlus, Shield, User, Trash2 } from "lucide-react";
import { useTheme } from "@/components/ui/ThemeContext";

interface SettingsForm {
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPass: string;
  smtpFrom: string;
  smtpFromName: string;
  batchSize: number;
  delayMs: number;
  unsubscribeUrl: string;
}

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt?: string;
}

export default function SettingsPage() {
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", role: "user" });
  const [creatingUser, setCreatingUser] = useState(false);

  const [form, setForm] = useState<SettingsForm>({
    smtpHost: "smtp.ionos.com",
    smtpPort: 587,
    smtpUser: "",
    smtpPass: "",
    smtpFrom: "",
    smtpFromName: "",
    batchSize: 50,
    delayMs: 1000,
    unsubscribeUrl: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const { mounted } = useTheme();

  useEffect(() => {
    async function loadData() {
      try {
        const meRes = await fetch("/api/auth/me");
        let meData: { user: { id: string; name: string; email: string; role: string } | null } = { user: null };
        try { meData = await meRes.json(); } catch {}

        const settingsRes = await fetch("/api/settings");
        let settingsData = null;
        try { settingsData = await settingsRes.json(); } catch {}

        setCurrentUser(meData.user);
        if (settingsData && !settingsData.error) {
          setForm(settingsData);
        }
        
        if (meData.user?.role === "admin") {
          const usersRes = await fetch("/api/settings/users");
          if (usersRes.ok) {
            try {
              const usersData = await usersRes.json();
              setUsers(Array.isArray(usersData) ? usersData : []);
            } catch {}
          }
        }
      } catch (err) {
        console.error("Error loading settings:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      let data;
      try {
        data = await res.json();
      } catch {
        data = { error: "Failed to parse server response" };
      }
      setSaving(false);
      if (res.ok) toast.success("Settings saved!");
      else toast.error(data.error || "Failed to save settings");
    } catch (err) {
      setSaving(false);
      const message = err instanceof Error ? err.message : "Failed to save settings";
      toast.error(message);
    }
  }

  async function handleTestSmtp() {
    setTesting(true);
    try {
      const res = await fetch("/api/settings/verify-smtp", { method: "POST" });
      let data;
      try {
        data = await res.json();
      } catch {
        data = { error: "Failed to parse server response" };
      }
      setTesting(false);
      if (res.ok && data.ok) toast.success(data.message);
      else toast.error(data.error ?? "Connection failed");
    } catch (err) {
      setTesting(false);
      const message = err instanceof Error ? err.message : "Connection failed";
      toast.error(message);
    }
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    if (!newUser.name || !newUser.email || !newUser.password) {
      toast.error("Please fill in all fields");
      return;
    }
    if (newUser.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    setCreatingUser(true);
    try {
      const res = await fetch("/api/settings/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      });
      let data;
      try {
        data = await res.json();
      } catch {
        data = { error: "Failed to parse server response" };
      }
      setCreatingUser(false);
      if (res.ok) {
        toast.success("User created successfully!");
        setNewUser({ name: "", email: "", password: "", role: "user" });
        const listRes = await fetch("/api/settings/users");
        if (listRes.ok) {
          try {
            const listData = await listRes.json();
            setUsers(Array.isArray(listData) ? listData : []);
          } catch {}
        }
      } else {
        toast.error(data.error || "Failed to create user");
      }
    } catch (err) {
      setCreatingUser(false);
      const message = err instanceof Error ? err.message : "Failed to create user";
      toast.error(message);
    }
  }

  async function handleDeleteUser(id: string) {
    if (!confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
    try {
      const res = await fetch(`/api/settings/users?id=${id}`, {
        method: "DELETE",
      });
      let data;
      try {
        data = await res.json();
      } catch {
        data = { error: "Failed to parse server response" };
      }
      if (res.ok) {
        toast.success("User deleted!");
        setUsers(users.filter((u) => u.id !== id));
      } else {
        toast.error(data.error || "Failed to delete user");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete user";
      toast.error(message);
    }
  }

  async function handleToggleRole(user: UserProfile) {
    const nextRole = user.role === "admin" ? "user" : "admin";
    try {
      const res = await fetch("/api/settings/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: user.id, role: nextRole }),
      });
      let data;
      try {
        data = await res.json();
      } catch {
        data = { error: "Failed to parse server response" };
      }
      if (res.ok) {
        toast.success(`User role updated to ${nextRole}!`);
        setUsers(users.map((u) => (u.id === user.id ? { ...u, role: nextRole } : u)));
      } else {
        toast.error(data.error || "Failed to update role");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update role";
      toast.error(message);
    }
  }

  if (loading || !mounted) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-apple-orange border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Settings"
        subtitle="Configure SMTP and sending options"
        actions={
          <Button onClick={handleSave} loading={saving} className="shadow-md">
            <Save className="w-4 h-4" /> Save Settings
          </Button>
        }
      />

      {/* Debug bar – shows current session info */}
      <div className="text-xs font-mono px-4 py-2 rounded-xl border border-apple-border bg-foreground/[0.02] text-foreground/60 flex items-center gap-2">
        <span className="font-bold text-foreground/40">SESSION DEBUG:</span>
        {currentUser
          ? <span>id=<b>{currentUser.id}</b> · email=<b>{currentUser.email}</b> · role=<b className={currentUser.role === 'admin' ? 'text-amber-500' : 'text-apple-orange'}>{currentUser.role}</b></span>
          : <span className="text-red-400">⚠ No session — not logged in?</span>
        }
      </div>

      <div className="flex flex-col gap-6 max-w-3xl">
        {/* SMTP */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-bold text-foreground tracking-tight">SMTP Configuration</h2>
            <p className="text-xs text-foreground/45 font-medium">For IONOS: smtp.ionos.com · port 587 · STARTTLS</p>
          </CardHeader>
          <CardBody className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <Input
                  label="SMTP Host"
                  value={form.smtpHost}
                  onChange={(e) => setForm({ ...form, smtpHost: e.target.value })}
                  placeholder="smtp.ionos.com"
                />
              </div>
              <Input
                label="Port"
                type="number"
                value={form.smtpPort}
                onChange={(e) => setForm({ ...form, smtpPort: Number(e.target.value) })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="SMTP Username"
                value={form.smtpUser}
                onChange={(e) => setForm({ ...form, smtpUser: e.target.value })}
                placeholder="your@ionos-email.com"
              />
              <Input
                label="SMTP Password"
                type="password"
                value={form.smtpPass}
                onChange={(e) => setForm({ ...form, smtpPass: e.target.value })}
                placeholder="••••••••"
                autoComplete="new-password"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="From Email"
                type="email"
                value={form.smtpFrom}
                onChange={(e) => setForm({ ...form, smtpFrom: e.target.value })}
                placeholder="hello@yourcompany.com"
              />
              <Input
                label="From Name"
                value={form.smtpFromName}
                onChange={(e) => setForm({ ...form, smtpFromName: e.target.value })}
                placeholder="Your Company"
              />
            </div>
            <div className="pt-2 border-t border-apple-border flex items-center justify-between">
              <span className="text-xs text-foreground/45 font-medium">Test connection using current credentials</span>
              <Button variant="outline" onClick={handleTestSmtp} loading={testing}>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Test SMTP Connection
              </Button>
            </div>
          </CardBody>
        </Card>

        {/* Sending */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-bold text-foreground tracking-tight">Sending Options</h2>
            <p className="text-xs text-foreground/45 font-medium">Configure batch rates and compliance links</p>
          </CardHeader>
          <CardBody className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Batch Size"
                type="number"
                value={form.batchSize}
                onChange={(e) => setForm({ ...form, batchSize: Number(e.target.value) })}
                hint="Emails processed per batch (1–500)"
              />
              <Input
                label="Delay per Email (ms)"
                type="number"
                value={form.delayMs}
                onChange={(e) => setForm({ ...form, delayMs: Number(e.target.value) })}
                hint="Milliseconds between emails (rate limiting)"
              />
            </div>
            <Input
              label="Unsubscribe URL"
              value={form.unsubscribeUrl}
              onChange={(e) => setForm({ ...form, unsubscribeUrl: e.target.value })}
              placeholder="https://yoursite.com/unsubscribe"
              hint="Auto-injected into every email for compliance"
            />
          </CardBody>
        </Card>

        {/* User Management Panel (Admin Only) */}
        {currentUser?.role === "admin" && (
          <Card>
            <CardHeader className="flex flex-row justify-between items-center border-b border-apple-border">
              <div>
                <h2 className="text-lg font-bold text-foreground tracking-tight">User Management</h2>
                <p className="text-xs text-foreground/45 font-medium">Create and manage accounts for administrative or standard users</p>
              </div>
            </CardHeader>
            <CardBody className="flex flex-col gap-6">
              
              {/* Add User Form */}
              <form onSubmit={handleCreateUser} className="p-5 bg-foreground/[0.02] border border-apple-border rounded-2xl flex flex-col gap-4">
                <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  <UserPlus className="w-4 h-4 text-apple-orange" /> Create New Account
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Input
                    label="Full Name"
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    placeholder="Jane Doe"
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    placeholder="jane@company.com"
                  />
                  <Input
                    label="Password"
                    type="password"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    placeholder="••••••••"
                  />
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-foreground/50 uppercase tracking-wider">Role</label>
                    <select
                      value={newUser.role}
                      onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                      className="w-full px-3 py-1.5 border border-apple-input-border rounded-xl text-xs text-foreground bg-apple-input-bg cursor-pointer focus:outline-none focus:bg-background focus:border-apple-orange transition-all duration-200"
                    >
                      <option value="user">Standard User</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button type="submit" loading={creatingUser} className="px-5 text-xs font-semibold shadow-sm">
                    Create User
                  </Button>
                </div>
              </form>

              {/* Users List */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-medium text-foreground">
                  <thead>
                    <tr className="border-b border-apple-border text-foreground/45 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4 font-semibold">User</th>
                      <th className="py-3 px-4 font-semibold">Email</th>
                      <th className="py-3 px-4 font-semibold">Role</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-apple-border/50">
                    {users.map((u) => {
                      const isSelf = u.id === currentUser.id;
                      return (
                        <tr key={u.id} className="hover:bg-foreground/[0.01] transition-colors">
                          <td className="py-3.5 px-4 font-bold flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-apple-orange/10 text-apple-orange font-bold flex items-center justify-center text-[13px] shrink-0 border border-apple-orange/10">
                              {u.name.substring(0, 2).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-foreground text-[13px]">{u.name}</p>
                              {isSelf && <span className="text-[10px] text-apple-orange font-semibold uppercase tracking-wider">You</span>}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-foreground/60 font-mono">{u.email}</td>
                          <td className="py-3.5 px-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              u.role === "admin"
                                ? "bg-amber-500/10 text-amber-500 border border-amber-500/15"
                                : "bg-apple-orange/15 text-apple-orange border border-apple-orange/20"
                            }`}>
                              {u.role === "admin" ? <Shield className="w-3 h-3" /> : <User className="w-3 h-3" />}
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex justify-end gap-2">
                              {!isSelf && (
                                <>
                                  <Button
                                    variant="outline"
                                    onClick={() => handleToggleRole(u)}
                                    className="py-1 px-2.5 text-[10px] uppercase font-bold"
                                  >
                                    Toggle Role
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    onClick={() => handleDeleteUser(u.id)}
                                    className="p-1.5 hover:text-red-500 hover:bg-red-500/5"
                                    title="Delete user"
                                  >
                                    <Trash2 className="w-4.5 h-4.5 text-foreground/45 hover:text-red-500 shrink-0" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
}
