import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { z } from "zod";
import { Field } from "./login";

export const Route = createFileRoute("/signup")({
  validateSearch: (s: Record<string, unknown>) => ({ role: ((s.role as string) === "employer" ? "employer" : "worker") as "worker" | "employer" }),
  component: SignupPage,
});

const baseSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().trim().min(7).max(20),
  location: z.string().trim().min(2).max(80),
});

function SignupPage() {
  const search = Route.useSearch();
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<"worker" | "employer">(search.role);
  const [form, setForm] = useState({
    fullName: "", email: "", password: "", phone: "", location: "",
    bankName: "", bankCode: "", accountNumber: "", skills: "", companyName: "",
  });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const r = baseSchema.safeParse(form);
    if (!r.success) return toast.error(r.error.issues[0].message);
    if (role === "worker" && (!form.bankName || !form.accountNumber)) return toast.error("Bank details are required for workers");
    setBusy(true);
    try {
      const u = await signup({
        role,
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        phone: form.phone,
        location: form.location,
        bankName: form.bankName || undefined,
        bankCode: form.bankCode || undefined,
        accountNumber: form.accountNumber || undefined,
        skills: form.skills ? form.skills.split(",").map((s) => s.trim()).filter(Boolean) : [],
        companyName: form.companyName || undefined,
      });
      toast.success("Account created!");
      navigate({ to: u.role === "employer" ? "/employer" : "/worker" });
    } catch (err: any) {
      toast.error(err.message ?? "Signup failed");
    } finally { setBusy(false); }
  }

  return (
    <div className="min-h-screen bg-surface">
      <div className="max-w-2xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
        <Link to="/" className="flex items-center gap-2 mb-8">
          <div className="size-8 bg-primary rounded-lg grid place-items-center"><div className="size-3 bg-white rounded-full" /></div>
          <span className="font-extrabold tracking-tight">NAIRAFLOW</span>
        </Link>

        <h1 className="text-4xl font-extrabold tracking-tighter mb-2">Create your account</h1>
        <p className="text-muted mb-8">Join the marketplace in under 2 minutes.</p>

        {/* Role toggle */}
        <div className="grid grid-cols-2 p-1 bg-card ring-1 ring-border rounded-2xl mb-8">
          {(["worker", "employer"] as const).map((r) => (
            <button
              key={r} type="button" onClick={() => setRole(r)}
              className={`py-3 rounded-xl text-sm font-bold transition-all ${
                role === r ? "bg-foreground text-background shadow-sm" : "text-muted hover:text-foreground"
              }`}
            >
              I'm a {r === "worker" ? "Worker" : "Employer"}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="bg-card ring-1 ring-border rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="grid sm:grid-cols-2 gap-5">
            <Field label={role === "employer" ? "Full name / Contact" : "Full name"}>
              <input value={form.fullName} onChange={set("fullName")} required className={inputCls} />
            </Field>
            {role === "employer" && (
              <Field label="Company name (optional)">
                <input value={form.companyName} onChange={set("companyName")} className={inputCls} />
              </Field>
            )}
            <Field label="Email">
              <input type="email" value={form.email} onChange={set("email")} required className={inputCls} />
            </Field>
            <Field label="Phone">
              <input value={form.phone} onChange={set("phone")} required placeholder="+234..." className={inputCls} />
            </Field>
            <Field label="Password">
              <input type="password" value={form.password} onChange={set("password")} required className={inputCls} />
            </Field>
            <Field label="Location">
              <input value={form.location} onChange={set("location")} required placeholder="Lagos, Abuja…" className={inputCls} />
            </Field>
          </div>

          {role === "worker" && (
            <>
              <div className="pt-4 border-t border-border">
                <h3 className="text-sm font-bold uppercase tracking-widest text-muted mb-4">Skills & Payout</h3>
                <Field label="Skills (comma-separated)" hint="e.g. Delivery, Video editing, Tutoring">
                  <input value={form.skills} onChange={set("skills")} placeholder="Errands, Design, Tutoring" className={inputCls} />
                </Field>
              </div>
              <div className="grid sm:grid-cols-3 gap-5">
                <Field label="Bank name">
                  <input value={form.bankName} onChange={set("bankName")} required className={inputCls} />
                </Field>
                <Field label="Bank code">
                  <input value={form.bankCode} onChange={set("bankCode")} className={inputCls} />
                </Field>
                <Field label="Account number">
                  <input value={form.accountNumber} onChange={set("accountNumber")} required className={inputCls} />
                </Field>
              </div>
            </>
          )}

          <button disabled={busy} className="w-full bg-primary text-primary-foreground py-3.5 rounded-xl font-bold shadow-cash hover:scale-[1.01] transition-transform disabled:opacity-50">
            {busy ? "Creating account…" : `Create ${role} account`}
          </button>
          <p className="text-[11px] text-muted text-center">
            By signing up you agree to Nairaflow's Terms & Escrow Protection Policy.
          </p>
        </form>

        <p className="text-center text-sm text-muted mt-6">
          Already have an account? <Link to="/login" className="font-bold text-primary">Log in</Link>
        </p>
      </div>
    </div>
  );
}

const inputCls = "w-full px-4 py-3 rounded-xl bg-background ring-1 ring-border focus:ring-2 focus:ring-primary outline-none transition";
