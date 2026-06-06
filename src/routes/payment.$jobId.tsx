import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { api, formatNaira } from "@/lib/api";
import { useState } from "react";
import { toast } from "sonner";
import { ShieldCheck, CreditCard, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/payment/$jobId")({ component: PaymentPage });

function PaymentPage() {
  return <AppShell><Inner /></AppShell>;
}

function Inner() {
  const { jobId } = Route.useParams();
  const job = api.getJob(jobId);
  const navigate = useNavigate();
  const [step, setStep] = useState<"pay" | "processing" | "success" | "failed">("pay");

  if (!job) return <div>Job not found</div>;

  function pay() {
    setStep("processing");
    setTimeout(() => {
      try {
        api.fundJob(jobId);
        setStep("success");
        toast.success("Payment confirmed — job is now LIVE");
      } catch (e: any) {
        setStep("failed");
        toast.error(e.message);
      }
    }, 1500);
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-extrabold tracking-tight mb-2">Fund Escrow</h1>
      <p className="text-muted mb-8">Job: <span className="font-semibold text-foreground">{job.title}</span></p>

      {step === "pay" && (
        <div className="space-y-6">
          <div className="bg-card ring-1 ring-border rounded-3xl p-6 sm:p-8">
            <div className="flex justify-between items-center pb-4 border-b border-border">
              <span className="text-sm text-muted">Total to charge</span>
              <span className="font-mono text-2xl font-extrabold">{formatNaira(job.budget)}</span>
            </div>
            <div className="pt-4 space-y-2 text-sm">
              <Row label="Worker payout (85%)" value={formatNaira(Math.round(job.budget * 0.85))} />
              <Row label="Platform fee (15%)" value={formatNaira(job.budget - Math.round(job.budget * 0.85))} />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-primary-soft text-primary flex items-start gap-3">
            <ShieldCheck className="size-5 mt-0.5 shrink-0" />
            <div className="text-sm">
              <div className="font-bold mb-1">Escrow Protection Active</div>
              <p className="text-primary/80">Your money is held by Nairaflow until you approve job completion. Full refund if cancelled before assignment.</p>
            </div>
          </div>

          <div className="bg-card ring-1 ring-border rounded-3xl p-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted mb-4">Pay with</h3>
            <button onClick={pay} className="w-full flex items-center justify-between p-5 rounded-xl ring-2 ring-primary bg-primary-soft hover:bg-primary/10 transition">
              <span className="flex items-center gap-3"><CreditCard className="size-5 text-primary" /><span className="font-bold">Flutterwave</span></span>
              <span className="text-xs font-mono text-muted">CARD · USSD · TRANSFER</span>
            </button>
          </div>

          <button onClick={pay} className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-bold text-lg shadow-cash hover:scale-[1.01] transition">
            Pay {formatNaira(job.budget)} & Fund Escrow
          </button>
        </div>
      )}

      {step === "processing" && (
        <div className="text-center py-20 bg-card ring-1 ring-border rounded-3xl">
          <div className="size-12 mx-auto rounded-full border-4 border-primary border-t-transparent animate-spin mb-6" />
          <h3 className="text-xl font-bold">Processing payment…</h3>
          <p className="text-muted mt-2">Securely talking to Flutterwave.</p>
        </div>
      )}

      {step === "success" && (
        <div className="text-center py-12 bg-card ring-1 ring-border rounded-3xl px-6">
          <div className="size-16 mx-auto rounded-full bg-primary-soft grid place-items-center mb-4">
            <CheckCircle2 className="size-9 text-primary" />
          </div>
          <h3 className="text-2xl font-extrabold mb-2">Payment confirmed!</h3>
          <p className="text-muted mb-2">{formatNaira(job.budget)} is now locked in escrow.</p>
          <p className="text-sm text-muted mb-8">Your job is LIVE. Workers can apply now.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/jobs/$jobId" params={{ jobId }} className="bg-foreground text-background px-6 py-3 rounded-xl font-bold">View job</Link>
            <button onClick={() => navigate({ to: "/employer" })} className="bg-card ring-1 ring-border px-6 py-3 rounded-xl font-bold">Back to dashboard</button>
          </div>
        </div>
      )}

      {step === "failed" && (
        <div className="text-center py-12 bg-card ring-1 ring-destructive/30 rounded-3xl px-6">
          <h3 className="text-2xl font-bold mb-2">Payment failed</h3>
          <p className="text-muted mb-6">Please try again or use a different method.</p>
          <button onClick={() => setStep("pay")} className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-bold">Retry</button>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between"><span className="text-muted">{label}</span><span className="font-mono font-semibold">{value}</span></div>;
}
