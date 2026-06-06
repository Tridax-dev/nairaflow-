import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StatusBadge } from "@/components/StatusBadge";
import { api, formatNaira } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ShieldCheck, MapPin, Calendar, Tag, Upload, Star } from "lucide-react";

export const Route = createFileRoute("/jobs/$jobId")({ component: JobDetail });

function JobDetail() {
  const { jobId } = Route.useParams();
  const { user } = useAuth();
  const router = useRouter();
  const navigate = useNavigate();
  const [, force] = useState(0);
  const refresh = () => force((n) => n + 1);

  const [job, setJob] = useState(() => (typeof window !== "undefined" ? api.getJob(jobId) : null));
  useEffect(() => { setJob(api.getJob(jobId)); }, [jobId]);

  if (!job) {
    return (
      <div className="bg-background min-h-screen">
        <SiteHeader />
        <div className="max-w-3xl mx-auto px-6 py-24 text-center">
          <h1 className="text-3xl font-extrabold mb-4">Job not found</h1>
          <Link to="/marketplace" className="text-primary font-bold">← Back to marketplace</Link>
        </div>
      </div>
    );
  }

  const isOwner = user?.id === job.employerId;
  const isWorker = user?.role === "worker";
  const hasApplied = user ? job.applicants.includes(user.id) : false;
  const isAssignedWorker = user?.id === job.workerId;

  function withRefresh(action: () => any, msg: string) {
    try { action(); setJob(api.getJob(jobId)); refresh(); toast.success(msg); }
    catch (e: any) { toast.error(e.message); }
  }

  return (
    <div className="bg-background min-h-screen">
      <SiteHeader />
      <div className="max-w-5xl mx-auto px-5 sm:px-6 py-10">
        <Link to="/marketplace" className="text-sm text-muted hover:text-foreground mb-6 inline-block">← Marketplace</Link>

        <div className="grid lg:grid-cols-[1fr_360px] gap-8">
          <div className="space-y-6">
            <div className="bg-card ring-1 ring-border rounded-3xl p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                <StatusBadge status={job.status} />
                <span className="text-[10px] font-mono text-muted">ID: {job.id.toUpperCase()}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">{job.title}</h1>
              <div className="flex flex-wrap gap-4 text-sm text-muted mb-6">
                <span className="flex items-center gap-1.5"><Tag className="size-4" />{job.category}</span>
                <span className="flex items-center gap-1.5"><MapPin className="size-4" />{job.location}</span>
                <span className="flex items-center gap-1.5"><Calendar className="size-4" />Due {job.deadline}</span>
              </div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-muted mb-3">Description</h3>
              <p className="text-foreground leading-relaxed whitespace-pre-wrap">{job.description}</p>
            </div>

            {/* Workflow actions */}
            <div className="bg-card ring-1 ring-border rounded-3xl p-6 sm:p-8">
              <h3 className="text-sm font-bold uppercase tracking-widest text-muted mb-4">Workflow</h3>

              {!user && (
                <Link to="/login" search={{ redirect: `/jobs/${jobId}` }} className="block w-full bg-primary text-primary-foreground py-3.5 rounded-xl font-bold text-center">
                  Log in to apply
                </Link>
              )}

              {isWorker && job.status === "OPEN" && !hasApplied && (
                <button onClick={() => withRefresh(() => api.applyToJob(jobId), "Application sent!")}
                  className="w-full bg-primary text-primary-foreground py-3.5 rounded-xl font-bold shadow-cash hover:scale-[1.01] transition">
                  Apply for this job
                </button>
              )}
              {isWorker && hasApplied && job.status === "OPEN" && (
                <div className="p-4 bg-primary-soft text-primary rounded-xl text-sm font-semibold">
                  ✓ Application sent. The employer will review applicants.
                </div>
              )}

              {isAssignedWorker && job.status === "IN_PROGRESS" && (
                <div className="space-y-3">
                  <ProofUpload onUpload={(url) => withRefresh(() => api.uploadProof(jobId, url), "Proof uploaded")} />
                  <button onClick={() => withRefresh(() => api.raiseDispute({ jobId, jobTitle: job.title, raisedBy: user!.fullName, reason: "Employer not responding", description: "" }), "Dispute raised")}
                    className="w-full text-sm text-muted hover:text-foreground py-2">Raise a dispute</button>
                </div>
              )}

              {isOwner && job.status === "AWAITING_PAYMENT" && (
                <button onClick={() => navigate({ to: "/payment/$jobId", params: { jobId } })}
                  className="w-full bg-primary text-primary-foreground py-3.5 rounded-xl font-bold shadow-cash">
                  Fund job (escrow) — {formatNaira(job.budget)}
                </button>
              )}

              {isOwner && job.status === "OPEN" && (
                <div>
                  <h4 className="font-bold mb-3">{job.applicants.length} applicant{job.applicants.length === 1 ? "" : "s"}</h4>
                  {job.applicants.length === 0 ? (
                    <p className="text-sm text-muted">Waiting for workers to apply…</p>
                  ) : (
                    <div className="space-y-2">
                      {job.applicants.map((aid) => {
                        const u = api.listUsers().find((x) => x.id === aid);
                        if (!u) return null;
                        return (
                          <div key={aid} className="flex items-center justify-between p-3 rounded-xl bg-secondary">
                            <div>
                              <div className="font-bold text-sm">{u.fullName}</div>
                              <div className="text-xs text-muted">{u.badge} · {u.jobsCompleted ?? 0} jobs · ★ {u.rating ?? "—"}</div>
                            </div>
                            <button onClick={() => withRefresh(() => api.assignWorker(jobId, aid), "Worker assigned")}
                              className="bg-foreground text-background px-4 py-2 rounded-lg text-xs font-bold">Assign</button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {isOwner && job.status === "IN_PROGRESS" && (
                <div className="space-y-3">
                  {job.proofUrl && (
                    <div className="p-4 rounded-xl bg-secondary">
                      <div className="text-xs font-bold uppercase tracking-widest text-muted mb-1">Proof submitted</div>
                      <div className="text-sm break-words">{job.proofUrl}</div>
                    </div>
                  )}
                  <button onClick={() => withRefresh(() => api.markComplete(jobId), `Released ${formatNaira(Math.round(job.budget * 0.85))} to worker`)}
                    className="w-full bg-primary text-primary-foreground py-3.5 rounded-xl font-bold shadow-cash">
                    Mark Complete & Release Escrow
                  </button>
                  <button onClick={() => withRefresh(() => api.raiseDispute({ jobId, jobTitle: job.title, raisedBy: user!.fullName, reason: "Worker did not complete task", description: "" }), "Dispute raised")}
                    className="w-full text-sm text-muted hover:text-foreground py-2">Raise a dispute</button>
                </div>
              )}

              {job.status === "COMPLETED" && (user?.id === job.employerId || user?.id === job.workerId) && !job.rating && (
                <RateForm onRate={(s, r) => withRefresh(() => api.rateJob(jobId, s, r), "Rating submitted")} />
              )}

              {job.status === "COMPLETED" && job.rating && (
                <div className="p-4 rounded-xl bg-primary-soft">
                  <div className="flex gap-1 mb-1">
                    {Array.from({ length: job.rating.stars }).map((_, i) => <Star key={i} className="size-4 fill-primary text-primary" />)}
                  </div>
                  <p className="text-sm">"{job.rating.review}" — {job.rating.by}</p>
                </div>
              )}

              {job.status === "DISPUTED" && (
                <div className="p-4 rounded-xl bg-amber-50 ring-1 ring-amber-200 text-amber-800 text-sm font-semibold">
                  ⚠ This job is under dispute. Admin is reviewing. Payment paused.
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-foreground text-background rounded-3xl p-6">
              <div className="text-xs font-bold uppercase tracking-widest text-background/60 mb-2">Budget (Escrow)</div>
              <div className="font-mono text-4xl font-extrabold text-primary mb-4">{formatNaira(job.budget)}</div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-background/60">Worker receives</span><span className="font-bold">{formatNaira(Math.round(job.budget * 0.85))}</span></div>
                <div className="flex justify-between"><span className="text-background/60">Platform fee (15%)</span><span className="font-bold">{formatNaira(job.budget - Math.round(job.budget * 0.85))}</span></div>
              </div>
              <div className="mt-6 flex items-center gap-2 text-xs text-background/60">
                <ShieldCheck className="size-4 text-primary" /> Protected by Nairaflow Escrow
              </div>
            </div>

            <div className="bg-card ring-1 ring-border rounded-3xl p-6">
              <div className="text-xs font-bold uppercase tracking-widest text-muted mb-3">Posted by</div>
              <div className="flex items-center gap-3">
                <div className="size-12 rounded-full bg-secondary grid place-items-center font-bold">
                  {job.employerName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="font-bold">{job.employerName}</div>
                  <div className="text-xs text-muted">{job.location}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}

function ProofUpload({ onUpload }: { onUpload: (url: string) => void }) {
  const [url, setUrl] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (url) onUpload(url); setUrl(""); }} className="space-y-3">
      <label className="block">
        <span className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">Submit proof of work</span>
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Link to screenshot, file, or note"
          className="w-full px-4 py-3 rounded-xl bg-background ring-1 ring-border focus:ring-2 focus:ring-primary outline-none" />
      </label>
      <button className="w-full bg-foreground text-background py-3 rounded-xl font-bold inline-flex items-center justify-center gap-2">
        <Upload className="size-4" /> Upload Proof
      </button>
    </form>
  );
}

function RateForm({ onRate }: { onRate: (stars: number, review: string) => void }) {
  const [stars, setStars] = useState(5);
  const [review, setReview] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); onRate(stars, review); }} className="space-y-3">
      <div className="text-xs font-bold uppercase tracking-widest text-muted">Leave a rating</div>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} onClick={() => setStars(n)}>
            <Star className={`size-7 ${n <= stars ? "fill-primary text-primary" : "text-muted"}`} />
          </button>
        ))}
      </div>
      <textarea value={review} onChange={(e) => setReview(e.target.value)} rows={3} placeholder="Share a quick review…"
        className="w-full px-4 py-3 rounded-xl bg-background ring-1 ring-border focus:ring-2 focus:ring-primary outline-none" />
      <button className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-bold">Submit review</button>
    </form>
  );
}
