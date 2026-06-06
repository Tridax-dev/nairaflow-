import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { api, formatNaira } from "@/lib/api";
import { Users, Briefcase, ShieldAlert, TrendingUp, BarChart3, DollarSign } from "lucide-react";

export const Route = createFileRoute("/admin")({ component: () => <AppShell><AdminDash /></AppShell> });

function AdminDash() {
  const a = api.analytics();
  const recentJobs = api.listJobs().slice(0, 5);
  const txns = api.listTransactions().slice(0, 6);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Platform Overview</h1>
        <p className="text-muted mt-1">Real-time analytics and operations.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={Users} label="Total Users" value={a.totalUsers} sub={`${a.totalWorkers}W · ${a.totalEmployers}E`} />
        <Stat icon={Briefcase} label="Total Jobs" value={a.totalJobs} sub={`${a.activeJobs} active`} />
        <Stat icon={ShieldAlert} label="Open Disputes" value={a.activeDisputes} accent={a.activeDisputes > 0 ? "warn" : undefined} />
        <Stat icon={DollarSign} label="Revenue (15% fees)" value={formatNaira(a.revenue)} accent="primary" />
      </div>

      <div className="bg-foreground text-background rounded-3xl p-6 sm:p-8">
        <div className="flex justify-between items-end mb-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-background/60 mb-1">Payment Volume (Escrow funded)</div>
            <div className="font-mono text-4xl font-extrabold text-primary">{formatNaira(a.volume)}</div>
          </div>
          <BarChart3 className="size-8 text-background/30" />
        </div>
        <div className="grid grid-cols-7 gap-2 h-24">
          {[60, 40, 78, 55, 90, 70, 95].map((h, i) => (
            <div key={i} className="bg-primary/30 rounded-t flex items-end">
              <div className="w-full bg-primary rounded-t" style={{ height: `${h}%` }} />
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card title="Recent Jobs" link={{ to: "/admin/jobs", label: "All jobs →" }}>
          {recentJobs.length === 0 ? <p className="text-sm text-muted p-4">No jobs yet.</p> :
            recentJobs.map((j) => (
              <Link key={j.id} to="/jobs/$jobId" params={{ jobId: j.id }} className="flex items-center justify-between p-3 rounded-xl hover:bg-secondary">
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">{j.title}</div>
                  <div className="text-xs text-muted">{j.employerName} · {j.status}</div>
                </div>
                <span className="font-mono font-bold text-sm shrink-0 ml-3">{formatNaira(j.budget)}</span>
              </Link>
            ))
          }
        </Card>

        <Card title="Recent Transactions">
          {txns.length === 0 ? <p className="text-sm text-muted p-4">No transactions yet.</p> :
            txns.map((t) => (
              <div key={t.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-secondary">
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">{t.jobTitle}</div>
                  <div className="text-xs text-muted">{t.type} · {t.status}</div>
                </div>
                <span className={`font-mono font-bold text-sm shrink-0 ml-3 ${t.type === "FEE" ? "text-primary" : t.type === "REFUND" ? "text-destructive" : ""}`}>
                  {t.type === "REFUND" ? "-" : "+"}{formatNaira(t.amount)}
                </span>
              </div>
            ))
          }
        </Card>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, sub, accent }: any) {
  const v = accent === "primary" ? "text-primary" : accent === "warn" ? "text-amber-500" : "";
  return (
    <div className="bg-card ring-1 ring-border rounded-2xl p-5">
      <div className="flex justify-between mb-3">
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted">{label}</span>
        <Icon className="size-4 text-muted" />
      </div>
      <div className={`text-2xl font-extrabold tracking-tight ${v}`}>{value}</div>
      {sub && <div className="text-xs text-muted mt-1">{sub}</div>}
    </div>
  );
}

function Card({ title, link, children }: { title: string; link?: { to: string; label: string }; children: React.ReactNode }) {
  return (
    <div className="bg-card ring-1 ring-border rounded-3xl p-5">
      <div className="flex items-center justify-between mb-4 px-1">
        <h3 className="font-extrabold">{title}</h3>
        {link && <Link to={link.to} className="text-xs font-bold text-primary">{link.label}</Link>}
      </div>
      <div className="space-y-1">{children}</div>
    </div>
  );
}
