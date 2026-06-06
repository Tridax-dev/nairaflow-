import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { JobCard } from "@/components/JobCard";
import { api, formatNaira } from "@/lib/api";
import dashboardImg from "@/assets/dashboard-preview.jpg";
import { ShieldCheck, Zap, Trophy } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Landing,
  head: () => ({
    meta: [
      { title: "Nairaflow — The hustle is secured" },
      { name: "description", content: "Small jobs for big dreams. Escrow-protected gig marketplace for the next generation of Nigerian workers." },
    ],
  }),
});

function Landing() {
  const jobs = typeof window !== "undefined" ? api.listJobs({ status: "OPEN" }).slice(0, 3) : [];

  return (
    <div className="bg-background">
      <SiteHeader />

      {/* Hero */}
      <header className="relative pt-16 sm:pt-20 pb-24 sm:pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 relative z-10">
          <div className="max-w-3xl animate-reveal">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-soft text-primary text-[12px] font-bold mb-6 tracking-wide uppercase">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              1,240 Jobs Active Now
            </div>
            <h1 className="text-5xl sm:text-6xl md:text-8xl font-extrabold tracking-tighter leading-[0.9] mb-8">
              The hustle is <span className="text-primary">secured.</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted max-w-xl mb-10 leading-relaxed">
              Small jobs for big dreams. Fast payments, verified badges, and zero-trust escrow protection for the next generation of Nigerian talent.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/signup" search={{ role: "worker" }} className="bg-primary text-primary-foreground px-8 py-4 rounded-xl text-lg font-bold shadow-cash hover:scale-[1.02] transition-transform text-center">
                Find Work
              </Link>
              <Link to="/signup" search={{ role: "employer" }} className="bg-background ring-1 ring-border px-8 py-4 rounded-xl text-lg font-bold hover:bg-secondary transition-colors text-center">
                Post a Job
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute right-0 top-0 w-1/2 h-full hidden lg:block pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[800px] bg-primary/5 rounded-[120px] rotate-12" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/3 -translate-y-1/3 w-[420px] h-[640px] ring-1 ring-black/5 rounded-[80px] -rotate-6 bg-white shadow-2xl overflow-hidden">
            <img src={dashboardImg} alt="Nairaflow mobile dashboard preview" width={1024} height={1408} className="w-full h-full object-cover" />
          </div>
        </div>
      </header>

      {/* Live opportunities */}
      <section className="py-20 sm:py-24 bg-surface">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight">Live Opportunities</h2>
              <p className="text-muted">Verified tasks with funded escrows.</p>
            </div>
            <Link to="/marketplace" className="text-sm font-bold text-primary flex items-center gap-1 group">
              View Marketplace <span className="group-hover:translate-x-1 transition-transform">→</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((j) => <JobCard key={j.id} job={j} />)}
          </div>
        </div>
      </section>

      {/* How / Escrow */}
      <section id="how" className="py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 grid md:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <h2 className="text-4xl font-extrabold tracking-tight leading-tight">Escrow Protection.<br />No "stories".</h2>
            {[
              { n: 1, t: "Employer Funds the Task", d: "Money is locked in our secure vault before the job even goes live. No payment, no posting." },
              { n: 2, t: "You Do the Work", d: "Complete the task and upload your proof. The system tracks your progress in real-time." },
              { n: 3, t: "Instant Release", d: "Once approved, 85% goes to your wallet instantly. We handle the 15% platform fee automatically." },
            ].map((s) => (
              <div key={s.n} className="flex gap-4">
                <div className="size-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-extrabold flex-shrink-0">{s.n}</div>
                <div>
                  <h4 className="font-bold mb-1">{s.t}</h4>
                  <p className="text-sm text-muted">{s.d}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-slate-900 rounded-[32px] p-8 text-white relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-8">
                <div className="size-3 rounded-full bg-primary animate-pulse" />
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">Trust Signal Engine</span>
              </div>
              <div className="space-y-4 mb-8">
                <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/10">
                  <span className="text-sm">Jobs Completed</span>
                  <span className="font-mono font-bold">42,109</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/10">
                  <span className="text-sm">Total Payouts</span>
                  <span className="font-mono font-bold text-primary">{formatNaira(120400000)}</span>
                </div>
              </div>
              <div className="p-6 bg-primary rounded-2xl">
                <div className="text-primary-foreground text-xs font-bold mb-1">CURRENT TIER</div>
                <div className="text-primary-foreground text-2xl font-extrabold mb-4">ELITE WORKER</div>
                <div className="w-full h-2 bg-black/10 rounded-full overflow-hidden">
                  <div className="w-[85%] h-full bg-foreground" />
                </div>
                <div className="flex justify-between mt-2 text-[10px] font-bold text-primary-foreground/60">
                  <span>PRO</span><span>MASTERY</span>
                </div>
              </div>
            </div>
            <div className="absolute -right-20 -bottom-20 size-64 bg-primary/20 blur-[100px] rounded-full" />
          </div>
        </div>
      </section>

      {/* Badges */}
      <section id="badges" className="py-20 bg-foreground text-background">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="max-w-2xl mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">Rise through the ranks.</h2>
            <p className="text-background/60">Consistency leads to higher badge levels, lower fees, and priority job access.</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { letter: "B", name: "Beginner", range: "0–10 Jobs", color: "text-slate-400" },
              { letter: "T", name: "Trusted", range: "11–50 Jobs", color: "text-primary", glow: true },
              { letter: "P", name: "Pro", range: "51–200 Jobs", color: "text-violet-400" },
              { letter: "E", name: "Elite", range: "200+ Jobs", color: "text-amber-400" },
            ].map((b) => (
              <div key={b.name} className={`bg-white/5 p-6 rounded-2xl border ${b.glow ? "border-primary/30 shadow-[0_0_30px_rgba(0,208,132,0.15)]" : "border-white/10"} text-center flex flex-col items-center`}>
                <div className="size-16 rounded-full bg-white/5 grid place-items-center mb-4">
                  <span className={`text-2xl font-extrabold ${b.color}`}>{b.letter}</span>
                </div>
                <p className="font-bold mb-1">{b.name}</p>
                <p className="text-[10px] text-background/40 uppercase tracking-widest font-mono">{b.range}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-28">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center">
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tighter mb-6">Ready to start the hustle?</h2>
          <p className="text-muted text-lg mb-10 max-w-xl mx-auto">Join thousands of young Nigerians earning safely through Nairaflow.</p>
          <div className="grid sm:grid-cols-3 gap-4 max-w-3xl mx-auto mb-12">
            {[
              { icon: ShieldCheck, t: "100% Escrow Protected" },
              { icon: Zap, t: "Instant Payouts" },
              { icon: Trophy, t: "Build Your Rep" },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.t} className="p-5 rounded-2xl bg-card ring-1 ring-border flex items-center gap-3">
                  <Icon className="size-5 text-primary" />
                  <span className="text-sm font-bold">{f.t}</span>
                </div>
              );
            })}
          </div>
          <Link to="/signup" className="inline-block bg-primary text-primary-foreground px-10 py-4 rounded-xl text-lg font-bold shadow-cash hover:scale-[1.02] transition-transform">
            Create your account
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
