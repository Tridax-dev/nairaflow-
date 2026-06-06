import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/lib/auth";
import { useState } from "react";
import { api } from "@/lib/api";
import { CATEGORIES } from "@/lib/types";
import { toast } from "sonner";

export const Route = createFileRoute("/post-job")({ component: PostJobPage });

function PostJobPage() {
  return <AppShell><PostJobInner /></AppShell>;
}

function PostJobInner() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "", description: "", category: CATEGORIES[0], budget: 5000,
    deadline: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    location: user?.location ?? "",
  });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [k]: k === "budget" ? Number(e.target.value) : e.target.value }));
  };

  if (user?.role !== "employer") {
    return <div className="text-center py-20"><h1 className="text-2xl font-bold mb-4">Employer access only</h1><p className="text-muted">Switch to an employer account to post jobs.</p></div>;
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.title.trim().length < 5) return toast.error("Title must be at least 5 characters");
    if (form.description.trim().length < 20) return toast.error("Add a more detailed description");
    if (form.budget < 500) return toast.error("Budget must be at least ₦500");
    try {
      const job = api.createJob(form);
      toast.success("Job created — fund escrow next");
      navigate({ to: "/payment/$jobId", params: { jobId: job.id } });
    } catch (e: any) { toast.error(e.message); }
  }

  const fee = Math.round(form.budget * 0.15);
  const worker = form.budget - fee;

  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight mb-2">Post a new job</h1>
      <p className="text-muted mb-8">Describe the task. After posting you'll fund escrow to make it live.</p>

      <form onSubmit={onSubmit} className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="bg-card ring-1 ring-border rounded-3xl p-6 sm:p-8 space-y-5">
          <Field label="Job title">
            <input value={form.title} onChange={set("title")} required placeholder="e.g. Help deliver groceries to VI"
              className={input} />
          </Field>
          <Field label="Description">
            <textarea value={form.description} onChange={set("description")} required rows={5} placeholder="Explain what needs to be done…"
              className={input} />
          </Field>
          <div className="grid sm:grid-cols-2 gap-5">
            <Field label="Category">
              <select value={form.category} onChange={set("category")} className={input}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Location">
              <input value={form.location} onChange={set("location")} required placeholder="Lekki, Lagos or Remote" className={input} />
            </Field>
            <Field label="Budget (₦)">
              <input type="number" min={500} step={500} value={form.budget} onChange={set("budget")} className={input} />
            </Field>
            <Field label="Deadline">
              <input type="date" value={form.deadline} onChange={set("deadline")} className={input} />
            </Field>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-foreground text-background rounded-3xl p-6 sticky top-24">
            <div className="text-xs font-bold uppercase tracking-widest text-background/60 mb-3">Escrow Breakdown</div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-background/60">Total funded</span><span className="font-mono font-bold">₦{form.budget.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-background/60">Worker receives</span><span className="font-mono font-bold text-primary">₦{worker.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-background/60">Platform fee (15%)</span><span className="font-mono font-bold">₦{fee.toLocaleString()}</span></div>
            </div>
            <button type="submit" className="w-full mt-6 bg-primary text-primary-foreground py-3.5 rounded-xl font-bold shadow-cash">
              Continue to payment →
            </button>
            <p className="text-[11px] text-background/40 mt-3">Funds are held securely until you approve completion.</p>
          </div>
        </div>
      </form>
    </div>
  );
}

const input = "w-full px-4 py-3 rounded-xl bg-background ring-1 ring-border focus:ring-2 focus:ring-primary outline-none";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">{label}</span>
      {children}
    </label>
  );
}
