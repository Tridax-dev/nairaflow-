import { Link } from "@tanstack/react-router";
import { formatNaira } from "@/lib/api";
import type { Job } from "@/lib/types";

export function JobCard({ job }: { job: Job }) {
  return (
    <Link
      to="/jobs/$jobId"
      params={{ jobId: job.id }}
      className="block bg-card p-6 rounded-2xl ring-1 ring-black/5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group"
    >
      <div className="flex justify-between items-start mb-6">
        <span className="px-2.5 py-1 bg-secondary rounded text-[10px] font-bold uppercase tracking-wider text-muted">
          {job.category}
        </span>
        <div className="font-mono text-xl font-bold text-primary">
          {formatNaira(job.budget)}
        </div>
      </div>
      <h3 className="text-lg font-bold mb-2 group-hover:text-primary transition-colors line-clamp-1">
        {job.title}
      </h3>
      <p className="text-sm text-muted line-clamp-2 mb-6">{job.description}</p>
      <div className="flex items-center justify-between pt-6 border-t border-border">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-full bg-secondary grid place-items-center text-[10px] font-bold text-muted">
            {job.employerName.slice(0, 2).toUpperCase()}
          </div>
          <span className="text-xs font-semibold">{job.employerName}</span>
        </div>
        <div className="text-[10px] font-mono text-muted">{job.location}</div>
      </div>
    </Link>
  );
}
