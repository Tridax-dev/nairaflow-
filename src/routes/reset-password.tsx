import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Field } from "./login";

export const Route = createFileRoute("/reset-password")({ component: ResetPage });

function ResetPage() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  return (
    <div className="min-h-screen bg-surface grid place-items-center p-6">
      <div className="w-full max-w-md bg-card ring-1 ring-border rounded-3xl p-8">
        <Link to="/" className="flex items-center gap-2 mb-6">
          <div className="size-7 bg-primary rounded-md grid place-items-center"><div className="size-2.5 bg-white rounded-full" /></div>
          <span className="font-extrabold tracking-tight">NAIRAFLOW</span>
        </Link>
        <h1 className="text-2xl font-extrabold mb-2">Reset your password</h1>
        <p className="text-sm text-muted mb-6">We'll send a reset link to your email.</p>
        {done ? (
          <div className="p-4 rounded-xl bg-primary-soft text-primary text-sm font-semibold">
            If an account exists for {email}, a reset link has been sent. Your temporary password is <span className="font-mono">newpass123</span>.
          </div>
        ) : (
          <form
            onSubmit={(e) => { e.preventDefault(); api.resetPassword(email); setDone(true); toast.success("Reset link sent"); }}
            className="space-y-5"
          >
            <Field label="Email">
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-background ring-1 ring-border focus:ring-2 focus:ring-primary outline-none" />
            </Field>
            <button className="w-full bg-foreground text-background py-3.5 rounded-xl font-bold">Send reset link</button>
          </form>
        )}
        <p className="text-center text-sm text-muted mt-6">
          Remember it? <Link to="/login" className="font-bold text-primary">Log in</Link>
        </p>
      </div>
    </div>
  );
}
