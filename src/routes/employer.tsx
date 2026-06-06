import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/lib/auth";
import { api, formatNaira } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";
import { PlusCircle, Briefcase, CheckCircle2, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/employer")({ component: () => <AppShell><EmployerDash /></AppShell> });

function EmployerDash() {
  const { user } = useAuth();
  if (!user) return null;
  const jobs = api.listJobs().filter((j) => j.employerId === user.id);
  const active = jobs.filter((j) => ["OPEN", "IN_PROGRESS"].includes(j.status));
  const completed = jobs.filter((j) => j.status === "COMPLETED");
  const disputes = jobs.filter((j) => j.status === "DISPUTED");
  const spent = api.listTransactions().filter((t) => t.type === "FUND").reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Hey, {(user.companyName || user.fullName).split(" ")[0]} 👋</h1>
          <p className="text-muted mt-1">{active.length} active job{active.length === 1 ? "" : "s"} · {disputes.length} open dispute{disputes.length === 1 ? "" : "s"}</p>
        </div>
        <Link to="/post-job" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-3 rounded-xl font-bold shadow-cash hover:scale-[1.02] transition self-start">
          <PlusCircle className="size-5" /> Post a job
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={Briefcase} label="Total Posted" value={String(jobs.length)} />
        <Stat icon={Briefcase} label="Active" value={String(active.length)} accent />
        <Stat icon={CheckCircle2} label="Completed" value={String(completed.length)} />
        <Stat icon={AlertTriangle} label="Total Spent" value={formatNaira(spent)} />
      </div>

      <Section title="Active Jobs" cta={{ to: "/post-job", label: "Post new →" }}>
        {active.length === 0 ? (
          <Empty title="No active jobs yet" body="Post your first task and fund the escrow to go live." cta={{ to: "/post-job", label: "Post a job" }} />
        ) : (
          active.map((j) => <JobRow key={j.id} job={j} />)
        )}
      </Section>

      {disputes.length > 0 && (
        <Section title="Disputed">
          {disputes.map((j) => <JobRow key={j.id} job={j} />)}
        </Section>
      )}

      {completed.length > 0 && (
        <Section title="Recently Completed">
          {completed.slice(0, 4).map((j) => <JobRow key={j.id} job={j} />)}
        </Section>
      )}
    </div>
  );
}

function Stat({ icon: Icon, label, value, accent }: any) {
  return (
    <div className="bg-card ring-1 ring-border rounded-2xl p-5">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted">{label}</span>
        <Icon className="size-4 text-muted" />
      </div>
      <div className={`text-2xl font-extrabold tracking-tight ${accent ? "text-primary" : ""}`}>{value}</div>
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
      <div className="grid sm:grid-cols-2 gap-3">{children}</div>
    </div>
  );
}

function JobRow({ job }: { job: any }) {
  return (
    <Link to="/jobs/$jobId" params={{ jobId: job.id }} className="block bg-card ring-1 ring-border rounded-2xl p-4 hover:ring-primary/30 transition">
      <div className="flex justify-between items-start gap-3 mb-3">
        <StatusBadge status={job.status} />
        <span className="font-mono font-extrabold">{formatNaira(job.budget)}</span>
      </div>
      <h3 className="font-bold mb-1 truncate">{job.title}</h3>
      <div className="text-xs text-muted flex justify-between">
        <span>{job.applicants.length} applicant{job.applicants.length === 1 ? "" : "s"}</span>
        <span>Due {job.deadline}</span>
      </div>
    </Link>
  );
}

function Empty({ title, body, cta }: { title: string; body: string; cta?: { to: string; label: string } }) {
  return (
    <div className="col-span-full text-center py-12 bg-card ring-1 ring-border rounded-2xl">
      <h4 className="font-bold mb-1">{title}</h4>
      <p className="text-sm text-muted mb-4">{body}</p>
      {cta && <Link to={cta.to} className="inline-block bg-primary text-primary-foreground px-5 py-2 rounded-xl text-sm font-bold">{cta.label}</Link>}
    </div>
  );
}
