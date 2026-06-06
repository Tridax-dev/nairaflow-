import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/profile")({ component: () => <AppShell><ProfilePage /></AppShell> });

function ProfilePage() {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName ?? "",
    phone: user?.phone ?? "",
    location: user?.location ?? "",
    bankName: user?.bankName ?? "",
    accountNumber: user?.accountNumber ?? "",
    skills: (user?.skills ?? []).join(", "),
  });
  if (!user) return null;

  const set = (k: keyof typeof form) => (e: any) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function save(e: React.FormEvent) {
    e.preventDefault();
    api.updateProfile({
      fullName: form.fullName,
      phone: form.phone,
      location: form.location,
      bankName: form.bankName,
      accountNumber: form.accountNumber,
      skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
    });
    refresh();
    toast.success("Profile updated");
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-extrabold tracking-tight mb-2">Profile & Settings</h1>
      <p className="text-muted mb-8">Manage your account, payout details, and skills.</p>

      <div className="bg-card ring-1 ring-border rounded-3xl p-6 mb-6 flex items-center gap-4">
        <div className="size-16 rounded-full bg-secondary grid place-items-center text-xl font-extrabold">
          {user.fullName.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <div className="font-extrabold text-lg">{user.fullName}</div>
          <div className="text-sm text-muted">{user.email} · <span className="uppercase font-bold">{user.role}</span></div>
          {user.role === "worker" && (
            <div className="text-xs mt-1 inline-block px-2 py-0.5 rounded bg-primary-soft text-primary font-bold">
              {user.badge} · ★ {user.rating?.toFixed(1) ?? "—"}
            </div>
          )}
        </div>
      </div>

      <form onSubmit={save} className="bg-card ring-1 ring-border rounded-3xl p-6 space-y-5">
        <F label="Full name"><input value={form.fullName} onChange={set("fullName")} className={input} /></F>
        <div className="grid sm:grid-cols-2 gap-5">
          <F label="Phone"><input value={form.phone} onChange={set("phone")} className={input} /></F>
          <F label="Location"><input value={form.location} onChange={set("location")} className={input} /></F>
        </div>
        {user.role === "worker" && (
          <>
            <F label="Skills (comma-separated)"><input value={form.skills} onChange={set("skills")} className={input} /></F>
            <div className="pt-4 border-t border-border">
              <h3 className="text-sm font-bold uppercase tracking-widest text-muted mb-4">Payout details</h3>
              <div className="grid sm:grid-cols-2 gap-5">
                <F label="Bank name"><input value={form.bankName} onChange={set("bankName")} className={input} /></F>
                <F label="Account number"><input value={form.accountNumber} onChange={set("accountNumber")} className={input} /></F>
              </div>
            </div>
          </>
        )}
        <button className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-bold shadow-cash">Save changes</button>
      </form>
    </div>
  );
}

const input = "w-full px-4 py-3 rounded-xl bg-background ring-1 ring-border focus:ring-2 focus:ring-primary outline-none";

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">{label}</span>{children}</label>;
}
