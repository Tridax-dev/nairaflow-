import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="bg-foreground text-background py-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <div className="size-6 bg-primary rounded-md" />
              <span className="font-extrabold text-lg tracking-tight">NAIRAFLOW</span>
            </div>
            <p className="text-background/60 max-w-sm mb-8">
              Empowering the next generation of Nigerian workers through secure, transparent, and instant gig opportunities.
            </p>
            <div className="flex gap-3">
              {["X", "IG", "IN"].map((s) => (
                <div key={s} className="size-10 rounded-full border border-white/10 grid place-items-center hover:bg-white/5 cursor-pointer text-sm font-bold">{s}</div>
              ))}
            </div>
          </div>
          <div>
            <h5 className="font-bold mb-6">For Workers</h5>
            <ul className="space-y-4 text-sm text-background/60">
              <li><Link to="/marketplace" className="hover:text-primary transition-colors">Browse Jobs</Link></li>
              <li><Link to="/signup" className="hover:text-primary transition-colors">Get Paid</Link></li>
              <li><a href="/#badges" className="hover:text-primary transition-colors">Badge System</a></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold mb-6">For Employers</h5>
            <ul className="space-y-4 text-sm text-background/60">
              <li><Link to="/post-job" className="hover:text-primary transition-colors">Post a Job</Link></li>
              <li><a href="/#how" className="hover:text-primary transition-colors">Escrow Security</a></li>
              <li><Link to="/signup" className="hover:text-primary transition-colors">Find Talent</Link></li>
            </ul>
          </div>
        </div>
        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-mono text-background/40">
          <p>© 2026 NAIRAFLOW. BUILT FOR THE HUSTLE.</p>
          <div className="flex gap-6">
            <span>PRIVACY POLICY</span>
            <span>TERMS OF SERVICE</span>
            <span>FLUTTERWAVE SECURED</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
