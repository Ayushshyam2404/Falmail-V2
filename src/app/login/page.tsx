"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardBody } from "@/components/ui/Card";
import { Sun, Moon } from "lucide-react";
import { toast } from "sonner";
import { Toaster } from "sonner";
import { useTheme } from "@/components/ui/ThemeContext";
import { FalconLogo } from "@/components/ui/FalconLogo";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const { theme, toggleTheme, mounted } = useTheme();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const body = mode === "login"
      ? { email: form.email, password: form.password }
      : form;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      toast.error(data.error ?? "Something went wrong");
      return;
    }

    toast.success(mode === "login" ? "Welcome back!" : "Account created!");
    router.push("/dashboard");
  }

  const isDark = theme === "dark";

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4 selection:bg-apple-blue/30 relative overflow-hidden transition-colors duration-300">
      {/* Dynamic background glow effect typical of Apple */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[var(--apple-glow)] rounded-full blur-[140px] pointer-events-none transition-colors duration-500" />
      
      {/* Floating Theme Toggler */}
      <div className="absolute top-6 right-6 z-20">
        <button
          onClick={toggleTheme}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-apple-card border border-apple-border shadow-sm text-foreground/75 hover:text-foreground hover:bg-foreground/[0.04] transition-colors cursor-pointer active:scale-95"
          aria-label="Toggle theme"
        >
          {mounted && (theme === "dark" ? (
            <Sun className="w-5 h-5 text-amber-500" />
          ) : (
            <Moon className="w-5 h-5 text-indigo-500" />
          ))}
        </button>
      </div>

      <Toaster position="top-center" toastOptions={{ style: { background: isDark ? "#1c1c1e" : "#ffffff", color: isDark ? "#f5f5f7" : "#1d1d1f", border: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}`, borderRadius: 12, fontWeight: 500 } }} />

      <div className="w-full max-w-sm relative z-10 animate-fade-in">
        {/* Logo Header */}
        <div className="flex flex-col items-center mb-9 text-center">
          <div className="w-12 h-12 bg-gradient-to-b from-foreground/[0.02] to-foreground/[0.06] border border-apple-border shadow-md flex items-center justify-center rounded-2xl mb-4.5">
            <FalconLogo size={32} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground mb-1.5">
            {mode === "login" ? "Sign in to Falmail" : "Create your account"}
          </h1>
          <p className="text-sm text-foreground/45 font-medium">
            {mode === "login" ? "Enter your details to proceed." : "Get started with email marketing."}
          </p>
        </div>

        <Card className="shadow-lg backdrop-blur-xl bg-apple-card/85">
          <CardBody className="p-8">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4.5">
              {mode === "register" && (
                <Input
                  label="Full Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="John Appleseed"
                  required
                  autoFocus
                />
              )}
              <Input
                label="Email Address"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.com"
                required
                autoFocus={mode === "login"}
              />
              <Input
                label="Password"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={mode === "register" ? "Min 8 characters" : "Required"}
                required
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />
              <Button type="submit" loading={loading} className="mt-3.5 w-full py-2.5 text-[14px]">
                {mode === "login" ? "Sign In" : "Continue"}
              </Button>
            </form>

            <div className="mt-7 pt-5.5 border-t border-apple-border text-center">
              <p className="text-[14px] text-foreground/50">
                {mode === "login" ? "Don't have an account? " : "Already have an account? "}
                <button
                  type="button"
                  onClick={() => setMode(mode === "login" ? "register" : "login")}
                  className="font-semibold text-apple-blue hover:text-apple-blue-hover transition-colors cursor-pointer"
                >
                  {mode === "login" ? "Sign up now." : "Sign in."}
                </button>
              </p>
            </div>
          </CardBody>
        </Card>

        <p className="text-center text-[12px] text-foreground/30 mt-8 font-semibold uppercase tracking-wider">
          Falmail · SMTP-powered email marketing
        </p>
      </div>
    </div>
  );
}
