import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { api, formatNaira } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";

export const Route = createFileRoute("/admin/jobs")({ component: () => <AppShell><JobsPage /></AppShell> });

function JobsPage() {
  const jobs = api.listJobs();
  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight mb-6">All Jobs</h1>
      <div className="space-y-3">
        {jobs.map((j) => (
          <Link key={j.id} to="/jobs/$jobId" params={{ jobId: j.id }} className="block bg-card ring-1 ring-border rounded-2xl p-5 hover:ring-primary/30">
            <div className="flex justify-between items-start gap-3 mb-2">
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge status={j.status} />
                <span className="text-[10px] font-mono text-muted">#{j.id.slice(-6)}</span>
              </div>
              <span className="font-mono font-extrabold">{formatNaira(j.budget)}</span>
            </div>
            <h3 className="font-bold">{j.title}</h3>
            <p className="text-xs text-muted mt-1">{j.employerName} · {j.category} · {j.location}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
