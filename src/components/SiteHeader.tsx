import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { useState } from "react";
import { Menu, X } from "lucide-react";

export function SiteHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  const dashHref =
    user?.role === "admin" ? "/admin"
    : user?.role === "employer" ? "/employer"
    : "/worker";

  const navLinks = [
    { to: "/marketplace", label: "Marketplace" },
    { to: "/#how", label: "How it Works", hash: true },
    { to: "/#badges", label: "Badges", hash: true },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="size-8 bg-primary rounded-lg flex items-center justify-center">
            <div className="size-3 bg-white rounded-full" />
          </div>
          <span className="font-extrabold text-xl tracking-tight">NAIRAFLOW</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((l) =>
            l.hash ? (
              <a key={l.to} href={l.to} className="text-sm font-medium hover:text-primary transition-colors">
                {l.label}
              </a>
            ) : (
              <Link key={l.to} to={l.to} className="text-sm font-medium hover:text-primary transition-colors" activeProps={{ className: "text-primary" }}>
                {l.label}
              </Link>
            ),
          )}
        </div>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link to={dashHref} className="text-sm font-semibold hover:text-primary">
                {user.fullName.split(" ")[0]}
              </Link>
              <button
                onClick={() => { logout(); navigate({ to: "/" }); }}
                className="text-sm font-semibold text-muted hover:text-foreground"
              >
                Log out
              </button>
              <Link to={dashHref} className="bg-foreground text-background px-5 py-2 rounded-full text-sm font-semibold hover:bg-foreground/90 transition-all">
                Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-semibold">Log in</Link>
              <Link to="/signup" className="bg-foreground text-background px-5 py-2 rounded-full text-sm font-semibold hover:bg-foreground/90 transition-all">
                Start Earning
              </Link>
            </>
          )}
        </div>

        <button className="md:hidden" onClick={() => setOpen((s) => !s)} aria-label="Menu">
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background animate-fade">
          <div className="px-5 py-4 flex flex-col gap-3">
            {navLinks.map((l) =>
              l.hash ? (
                <a key={l.to} href={l.to} onClick={() => setOpen(false)} className="text-sm font-semibold py-2">{l.label}</a>
              ) : (
                <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="text-sm font-semibold py-2">{l.label}</Link>
              ),
            )}
            <div className="h-px bg-border my-2" />
            {user ? (
              <>
                <Link to={dashHref} onClick={() => setOpen(false)} className="bg-primary text-foreground px-5 py-3 rounded-xl text-sm font-bold text-center">
                  Go to dashboard
                </Link>
                <button onClick={() => { logout(); setOpen(false); navigate({ to: "/" }); }} className="text-sm font-semibold py-2 text-left text-muted">
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="text-sm font-semibold py-2">Log in</Link>
                <Link to="/signup" onClick={() => setOpen(false)} className="bg-foreground text-background px-5 py-3 rounded-xl text-sm font-bold text-center">
                  Start Earning
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
