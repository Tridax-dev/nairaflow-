import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { z } from "zod";

export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>) => ({ redirect: (s.redirect as string) || "" }),
  component: LoginPage,
});

const schema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(6, "Password too short"),
});

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const search = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const r = schema.safeParse({ email, password });
    if (!r.success) return toast.error(r.error.issues[0].message);
    setBusy(true);
    try {
      const u = await login(email, password);
      toast.success(`Welcome back, ${u.fullName.split(" ")[0]}!`);
      const dest = search.redirect || (u.role === "admin" ? "/admin" : u.role === "employer" ? "/employer" : "/worker");
      navigate({ to: dest });
    } catch (err: any) {
      toast.error(err.message ?? "Login failed");
    } finally { setBusy(false); }
  }

  return (
    <div className="min-h-screen bg-surface grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-foreground text-background">
        <Link to="/" className="flex items-center gap-2">
          <div className="size-8 bg-primary rounded-lg grid place-items-center"><div className="size-3 bg-white rounded-full" /></div>
          <span className="font-extrabold tracking-tight">NAIRAFLOW</span>
        </Link>
        <div>
          <h2 className="text-5xl font-extrabold tracking-tighter mb-6">Welcome<br />back, hustler.</h2>
          <p className="text-background/60 max-w-sm">Pick up where you left off. Your escrow, your jobs, your wallet — all secured.</p>
        </div>
        <div className="text-[10px] font-mono text-background/40 uppercase tracking-widest">JWT-PROTECTED · FLUTTERWAVE SECURED</div>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-12">
        <form onSubmit={onSubmit} className="w-full max-w-md space-y-6">
          <Link to="/" className="lg:hidden flex items-center gap-2 mb-4">
            <div className="size-7 bg-primary rounded-md grid place-items-center"><div className="size-2.5 bg-white rounded-full" /></div>
            <span className="font-extrabold tracking-tight">NAIRAFLOW</span>
          </Link>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Log in</h1>
            <p className="text-muted mt-1 text-sm">Enter your credentials to continue.</p>
          </div>
          <Field label="Email">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="w-full px-4 py-3 rounded-xl bg-card ring-1 ring-border focus:ring-2 focus:ring-primary outline-none transition" />
          </Field>
          <Field label="Password">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
              className="w-full px-4 py-3 rounded-xl bg-card ring-1 ring-border focus:ring-2 focus:ring-primary outline-none transition" />
          </Field>
          <button disabled={busy} className="w-full bg-foreground text-background py-3.5 rounded-xl font-bold hover:bg-foreground/90 transition disabled:opacity-50">
            {busy ? "Signing in…" : "Log in"}
          </button>
          <div className="flex justify-between text-sm">
            <Link to="/reset-password" className="text-muted hover:text-foreground">Forgot password?</Link>
            <Link to="/signup" className="font-bold text-primary">Create account →</Link>
          </div>
          <div className="text-[11px] text-muted text-center pt-4 border-t border-border">
            Admin demo: <span className="font-mono">admin@nairaflow.com</span> / <span className="font-mono">admin123</span>
          </div>
        </form>
      </div>
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-muted mt-1.5">{hint}</span>}
    </label>
  );
}
