import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { type ReactNode, useEffect } from "react";
import type { Role } from "@/lib/types";
import {
  LayoutDashboard, Briefcase, Wallet, MessageSquareWarning, Star,
  Settings, LogOut, ShieldCheck, Users, BarChart3, PlusCircle,
} from "lucide-react";

const NAV: Record<Role, { to: string; label: string; icon: any }[]> = {
  worker: [
    { to: "/worker", label: "Dashboard", icon: LayoutDashboard },
    { to: "/marketplace", label: "Find Jobs", icon: Briefcase },
    { to: "/wallet", label: "Wallet", icon: Wallet },
    { to: "/disputes", label: "Disputes", icon: MessageSquareWarning },
    { to: "/profile", label: "Profile", icon: Settings },
  ],
  employer: [
    { to: "/employer", label: "Dashboard", icon: LayoutDashboard },
    { to: "/post-job", label: "Post a Job", icon: PlusCircle },
    { to: "/wallet", label: "Transactions", icon: Wallet },
    { to: "/disputes", label: "Disputes", icon: MessageSquareWarning },
    { to: "/profile", label: "Profile", icon: Settings },
  ],
  admin: [
    { to: "/admin", label: "Overview", icon: BarChart3 },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/jobs", label: "Jobs", icon: Briefcase },
    { to: "/admin/disputes", label: "Disputes", icon: ShieldCheck },
  ],
};

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login", search: { redirect: pathname } });
  }, [loading, user, navigate, pathname]);

  if (loading || !user) {
    return (
      <div className="min-h-screen grid place-items-center bg-background">
        <div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const items = NAV[user.role];

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-background border-r border-border sticky top-0 h-screen">
        <Link to="/" className="flex items-center gap-2 px-6 h-16 border-b border-border">
          <div className="size-8 bg-primary rounded-lg grid place-items-center"><div className="size-3 bg-white rounded-full" /></div>
          <span className="font-extrabold tracking-tight">NAIRAFLOW</span>
        </Link>
        <div className="px-3 py-4 flex-1">
          <div className="px-3 mb-3 text-[10px] font-bold text-muted uppercase tracking-widest">
            {user.role}
          </div>
          {items.map((i) => {
            const Icon = i.icon;
            const active = pathname === i.to || (i.to !== "/" + user.role && pathname.startsWith(i.to));
            return (
              <Link
                key={i.to} to={i.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold mb-1 transition-colors ${
                  active ? "bg-foreground text-background" : "text-foreground hover:bg-secondary"
                }`}
              >
                <Icon className="size-4" />
                {i.label}
              </Link>
            );
          })}
        </div>
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-10 rounded-full bg-secondary grid place-items-center text-xs font-bold">
              {user.fullName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">{user.fullName}</div>
              <div className="text-xs text-muted truncate">{user.email}</div>
            </div>
          </div>
          <button
            onClick={() => { logout(); navigate({ to: "/" }); }}
            className="w-full flex items-center gap-2 text-sm font-semibold text-muted hover:text-foreground"
          >
            <LogOut className="size-4" /> Log out
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        {/* Mobile header */}
        <header className="lg:hidden sticky top-0 z-40 bg-background/90 backdrop-blur border-b border-border h-14 px-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="size-7 bg-primary rounded-md grid place-items-center"><div className="size-2.5 bg-white rounded-full" /></div>
            <span className="font-extrabold text-sm tracking-tight">NAIRAFLOW</span>
          </Link>
          <button onClick={() => { logout(); navigate({ to: "/" }); }} className="text-xs font-bold text-muted">
            Log out
          </button>
        </header>

        <div className="p-5 sm:p-8 pb-28 lg:pb-12 max-w-6xl mx-auto">{children}</div>

        {/* Mobile bottom nav */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-background border-t border-border">
          <div className="grid grid-cols-5 px-2 py-1.5 max-w-md mx-auto">
            {items.slice(0, 5).map((i) => {
              const Icon = i.icon;
              const active = pathname === i.to;
              return (
                <Link key={i.to} to={i.to} className={`flex flex-col items-center gap-1 py-1.5 rounded-lg ${active ? "text-primary" : "text-muted"}`}>
                  <Icon className="size-5" />
                  <span className="text-[9px] font-bold uppercase tracking-wider">{i.label.split(" ")[0]}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </main>
    </div>
  );
}
