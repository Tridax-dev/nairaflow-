import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { JobCard } from "@/components/JobCard";
import { api } from "@/lib/api";
import { CATEGORIES } from "@/lib/types";
import { useState, useMemo, useEffect } from "react";
import { Search } from "lucide-react";

export const Route = createFileRoute("/marketplace")({
  component: Marketplace,
  head: () => ({ meta: [{ title: "Job Marketplace — Nairaflow" }, { name: "description", content: "Browse open, escrow-funded jobs in your area." }] }),
});

function Marketplace() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("");
  const [tick, setTick] = useState(0);
  useEffect(() => { setTick(1); }, []); // client refresh

  const jobs = useMemo(
    () => (tick ? api.listJobs({ status: "OPEN", category: cat || undefined, q: q || undefined }) : []),
    [q, cat, tick],
  );

  return (
    <div className="bg-background">
      <SiteHeader />
      <div className="bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-10 sm:py-16">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tighter mb-3">Find your next gig.</h1>
          <p className="text-muted text-lg mb-8">Every job below is escrow-funded. Apply with confidence.</p>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted" />
              <input
                value={q} onChange={(e) => setQ(e.target.value)}
                placeholder="Search jobs by title or description…"
                className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-card ring-1 ring-border focus:ring-2 focus:ring-primary outline-none"
              />
            </div>
            <select
              value={cat} onChange={(e) => setCat(e.target.value)}
              className="px-4 py-3.5 rounded-xl bg-card ring-1 ring-border font-semibold text-sm"
            >
              <option value="">All categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-6 py-12">
        {jobs.length === 0 ? (
          <div className="text-center py-20 bg-card ring-1 ring-border rounded-3xl">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-xl font-bold mb-2">No jobs match your filters</h3>
            <p className="text-muted">Try adjusting your search or browse all categories.</p>
          </div>
        ) : (
          <>
            <div className="mb-6 text-sm font-bold text-muted uppercase tracking-widest">
              {jobs.length} {jobs.length === 1 ? "job" : "jobs"} available
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs.map((j) => <JobCard key={j.id} job={j} />)}
            </div>
          </>
        )}
      </div>

      <SiteFooter />
    </div>
  );
}
