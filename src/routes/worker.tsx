import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/lib/auth";
import { api, formatNaira } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";
import { TrendingUp, CheckCircle2, Wallet, Trophy } from "lucide-react";

export const Route = createFileRoute("/worker")({ component: () => <AppShell><WorkerDash /></AppShell> });

function WorkerDash() {
  const { user } = useAuth();
  if (!user) return null;
  const jobs = api.listJobs();
  const myJobs = jobs.filter((j) => j.workerId === user.id);
  const active = myJobs.filter((j) => j.status === "IN_PROGRESS");
  const completed = myJobs.filter((j) => j.status === "COMPLETED");
  const applied = jobs.filter((j) => j.applicants.includes(user.id) && j.status === "OPEN");

  const pendingEarnings = active.reduce((s, j) => s + Math.round(j.budget * 0.85), 0);

  const badgeColors: Record<string, string> = {
    Beginner: "text-slate-500", Trusted: "text-primary", Pro: "text-violet-500", Elite: "text-amber-500",
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Welcome back, {user.fullName.split(" ")[0]} 👋</h1>
          <p className="text-muted mt-1">You have {active.length} active task{active.length === 1 ? "" : "s"} and {formatNaira(pendingEarnings)} pending in escrow.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary-soft text-primary text-xs font-bold uppercase tracking-wider self-start">
          <Trophy className="size-4" /> {user.badge ?? "Beginner"} Badge
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Total Earned" value={formatNaira(user.earnings ?? 0)} accent />
        <Stat label="Jobs Completed" value={String(user.jobsCompleted ?? 0)} />
        <Stat label="Pending Escrow" value={formatNaira(pendingEarnings)} pill="SECURED" />
        <Stat label="Success Rate" value={`${user.successRate ?? 100}%`} bar={user.successRate ?? 100} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Section title="Active Assignments" cta={{ to: "/marketplace", label: "Find more →" }}>
            {active.length === 0 ? (
              <Empty icon={Wallet} title="No active jobs" body="Browse the marketplace to find your next gig." cta={{ to: "/marketplace", label: "Browse jobs" }} />
            ) : (
              active.map((j) => <JobRow key={j.id} job={j} />)
            )}
          </Section>

          {applied.length > 0 && (
            <Section title="Pending Applications">
              {applied.map((j) => <JobRow key={j.id} job={j} />)}
            </Section>
          )}

          {completed.length > 0 && (
            <Section title="Recently Completed">
              {completed.slice(0, 3).map((j) => <JobRow key={j.id} job={j} />)}
            </Section>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-foreground text-background rounded-3xl p-7">
            <h3 className="text-xs font-bold uppercase tracking-widest text-background/60 mb-5">My Reputation</h3>
            <div className="flex items-center gap-4 mb-6">
              <div className="relative size-20 grid place-items-center">
                <div className="absolute inset-0 rounded-full ring-4 ring-primary/20" />
                <div className="absolute inset-0 rounded-full ring-4 ring-primary border-t-transparent rotate-45" />
                <span className="text-2xl font-extrabold">{(user.rating ?? 0).toFixed(1)}</span>
              </div>
              <div>
                <div className={`text-lg font-extrabold ${badgeColors[user.badge ?? "Beginner"]}`}>{user.badge ?? "Beginner"} Worker</div>
                <p className="text-sm text-background/60">{user.jobsCompleted ?? 0} jobs · ★ {user.rating?.toFixed(1) ?? "—"}</p>
              </div>
            </div>
            <div className="flex justify-between text-xs font-bold mb-2"><span className="text-background/60 uppercase">Next: {nextBadge(user.badge)}</span><span>{progressTo(user.jobsCompleted ?? 0)}%</span></div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-primary" style={{ width: `${progressTo(user.jobsCompleted ?? 0)}%` }} />
            </div>
          </div>

          <div className="bg-primary-soft rounded-3xl p-6">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="size-4 text-primary" />
              <h4 className="font-bold text-sm">Escrow Protection</h4>
            </div>
            <p className="text-xs text-primary/80 leading-relaxed">All employers pay upfront. Your payment is held securely and released instantly when the job is marked complete.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function nextBadge(b?: string) {
  if (b === "Elite") return "MASTERY";
  if (b === "Pro") return "ELITE";
  if (b === "Trusted") return "PRO";
  return "TRUSTED";
}
function progressTo(jobs: number) {
  if (jobs >= 200) return 100;
  if (jobs >= 51) return Math.min(100, ((jobs - 51) / 149) * 100);
  if (jobs >= 11) return Math.min(100, ((jobs - 11) / 40) * 100);
  return Math.min(100, (jobs / 11) * 100);
}

function Stat({ label, value, accent, pill, bar }: { label: string; value: string; accent?: boolean; pill?: string; bar?: number }) {
  return (
    <div className="bg-card ring-1 ring-border rounded-2xl p-5">
      <div className="text-[10px] font-bold uppercase tracking-widest text-muted mb-2">{label}</div>
      <div className="flex items-center gap-2">
        <span className={`text-2xl font-extrabold tracking-tight ${accent ? "text-primary" : ""}`}>{value}</span>
        {pill && <span className="text-[9px] font-bold bg-primary-soft text-primary px-1.5 py-0.5 rounded">{pill}</span>}
      </div>
      {bar !== undefined && (
        <div className="mt-2 h-1 bg-secondary rounded-full overflow-hidden"><div className="h-full bg-primary" style={{ width: `${bar}%` }} /></div>
      )}
    </div>
  );
}

function Section({ title, cta, children }: { title: string; cta?: { to: string; label: string }; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-extrabold">{title}</h2>
        {cta && <Link to={cta.to} className="text-sm font-bold text-primary">{cta.label}</Link>}
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function JobRow({ job }: { job: any }) {
  return (
    <Link to="/jobs/$jobId" params={{ jobId: job.id }} className="block bg-card ring-1 ring-border rounded-2xl p-4 hover:ring-primary/30 transition">
      <div className="flex justify-between items-start gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1"><StatusBadge status={job.status} /><span className="text-[10px] font-mono text-muted">#{job.id.slice(-4)}</span></div>
          <h3 className="font-bold truncate">{job.title}</h3>
          <p className="text-xs text-muted">Due {job.deadline}</p>
        </div>
        <div className="text-right shrink-0">
          <div className="font-mono font-extrabold">{formatNaira(job.budget)}</div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-muted">Escrow</div>
        </div>
      </div>
    </Link>
  );
}

function Empty({ icon: Icon, title, body, cta }: { icon: any; title: string; body: string; cta?: { to: string; label: string } }) {
  return (
    <div className="text-center py-12 bg-card ring-1 ring-border rounded-2xl">
      <Icon className="size-8 text-muted mx-auto mb-3" />
      <h4 className="font-bold mb-1">{title}</h4>
      <p className="text-sm text-muted mb-4">{body}</p>
      {cta && <Link to={cta.to} className="inline-block bg-primary text-primary-foreground px-5 py-2 rounded-xl text-sm font-bold">{cta.label}</Link>}
    </div>
  );
}
