import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";

export const Route = createFileRoute("/admin/users")({ component: () => <AppShell><UsersPage /></AppShell> });

function UsersPage() {
  const users = api.listUsers();
  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight mb-6">All Users</h1>
      <div className="bg-card ring-1 ring-border rounded-3xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-secondary">
            <tr className="text-left">
              <Th>Name</Th><Th>Role</Th><Th>Email</Th><Th>Location</Th><Th>Jobs</Th><Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-border">
                <Td className="font-bold">{u.fullName}</Td>
                <Td><span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-secondary">{u.role}</span></Td>
                <Td>{u.email}</Td>
                <Td>{u.location ?? "—"}</Td>
                <Td>{u.jobsCompleted ?? 0}</Td>
                <Td><span className="text-xs font-bold text-primary">Active</span></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const Th = (p: any) => <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-muted" {...p} />;
const Td = (p: any) => <td className="px-4 py-3" {...p} />;
