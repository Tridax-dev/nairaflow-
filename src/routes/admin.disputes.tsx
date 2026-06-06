import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/admin/disputes")({ component: () => <AppShell><DisputesPage /></AppShell> });

function DisputesPage() {
  const [tick, setTick] = useState(0);
  const disputes = api.listDisputes();

  function resolve(id: string, outcome: "RELEASE" | "REFUND" | "SPLIT") {
    api.resolveDispute(id, outcome);
    setTick(tick + 1);
    toast.success(`Dispute resolved: ${outcome}`);
  }

  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight mb-6">Disputes</h1>
      {disputes.length === 0 ? (
        <div className="text-center py-16 bg-card ring-1 ring-border rounded-3xl">
          <div className="text-4xl mb-3">🕊️</div>
          <h3 className="font-bold">No disputes</h3>
          <p className="text-sm text-muted">Everything is running smoothly.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {disputes.map((d) => (
            <div key={d.id} className="bg-card ring-1 ring-border rounded-3xl p-6">
              <div className="flex items-center justify-between mb-3">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${d.status === "OPEN" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>
                  {d.status}
                </span>
                <span className="text-[10px] font-mono text-muted">{new Date(d.createdAt).toLocaleString()}</span>
              </div>
              <h3 className="font-bold mb-1">{d.jobTitle}</h3>
              <p className="text-sm text-muted mb-2">Raised by <strong>{d.raisedBy}</strong> · Reason: {d.reason}</p>
              {d.description && <p className="text-sm">{d.description}</p>}
              {d.status === "OPEN" && (
                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-border">
                  <button onClick={() => resolve(d.id, "RELEASE")} className="bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-bold">Release to worker</button>
                  <button onClick={() => resolve(d.id, "REFUND")} className="bg-destructive text-destructive-foreground px-4 py-2 rounded-xl text-sm font-bold">Refund employer</button>
                  <button onClick={() => resolve(d.id, "SPLIT")} className="bg-foreground text-background px-4 py-2 rounded-xl text-sm font-bold">Split payment</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
