import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { api, formatNaira } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/wallet")({ component: () => <AppShell><WalletPage /></AppShell> });

function WalletPage() {
  const { user } = useAuth();
  const txns = api.listTransactions();

  const balance = user?.role === "worker" ? user.earnings ?? 0 : 0;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold tracking-tight">Wallet & Transactions</h1>

      {user?.role === "worker" && (
        <div className="bg-foreground text-background rounded-3xl p-7">
          <div className="text-xs font-bold uppercase tracking-widest text-background/60 mb-2">Available Balance</div>
          <div className="font-mono text-5xl font-extrabold text-primary mb-6">{formatNaira(balance)}</div>
          <button className="bg-primary text-primary-foreground px-5 py-3 rounded-xl font-bold">Withdraw to bank</button>
        </div>
      )}

      <div className="bg-card ring-1 ring-border rounded-3xl overflow-hidden">
        <div className="p-5 border-b border-border">
          <h3 className="font-extrabold">Transaction History</h3>
        </div>
        {txns.length === 0 ? (
          <div className="p-12 text-center text-muted">
            <p>No transactions yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {txns.map((t) => (
              <div key={t.id} className="p-4 flex items-center justify-between">
                <div className="min-w-0">
                  <div className="font-bold truncate">{t.jobTitle}</div>
                  <div className="text-xs text-muted">{t.type} · {new Date(t.createdAt).toLocaleString()}</div>
                </div>
                <div className={`font-mono font-extrabold ${t.type === "PAYOUT" ? "text-primary" : t.type === "FEE" ? "text-muted" : ""}`}>
                  {t.type === "REFUND" ? "-" : "+"}{formatNaira(t.amount)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
