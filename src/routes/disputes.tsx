import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/disputes")({ component: () => <AppShell><DisputesPage /></AppShell> });

function DisputesPage() {
  const { user } = useAuth();
  const disputes = api.listDisputes().filter((d) =>
    user?.role === "admin" ? true : d.raisedBy === user?.fullName,
  );

  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight mb-6">My Disputes</h1>
      {disputes.length === 0 ? (
        <div className="text-center py-16 bg-card ring-1 ring-border rounded-3xl">
          <div className="text-4xl mb-3">🕊️</div>
          <h3 className="font-bold">No disputes raised</h3>
          <p className="text-sm text-muted">You're in good standing.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {disputes.map((d) => (
            <div key={d.id} className="bg-card ring-1 ring-border rounded-2xl p-5">
              <div className="flex justify-between items-center mb-2">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${d.status === "OPEN" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>{d.status}</span>
                <span className="text-[10px] font-mono text-muted">{new Date(d.createdAt).toLocaleDateString()}</span>
              </div>
              <h3 className="font-bold">{d.jobTitle}</h3>
              <p className="text-sm text-muted">{d.reason}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
