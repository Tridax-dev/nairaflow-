/**
 * API client layer. Currently uses localStorage as a mock backend so the
 * frontend works standalone. To connect to the real NestJS backend, replace
 * the function bodies with fetch() calls — function signatures already match
 * the documented endpoints (auth, jobs, escrow, disputes, ratings, admin).
 */
import type { Job, User, Transaction, Dispute, Role, Badge, JobStatus } from "./types";
import { seedJobs } from "./mock-data";

const K = {
  users: "nf_users",
  session: "nf_session",
  jobs: "nf_jobs",
  txns: "nf_txns",
  disputes: "nf_disputes",
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try { return JSON.parse(raw) as T; } catch { return fallback; }
}
function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

function ensureSeeded() {
  if (typeof window === "undefined") return;
  if (!localStorage.getItem(K.jobs)) write(K.jobs, seedJobs);
  if (!localStorage.getItem(K.users)) {
    const admin: User = {
      id: "admin-1",
      role: "admin",
      fullName: "Platform Admin",
      email: "admin@nairaflow.com",
    };
    write(K.users, [admin]);
  }
  if (!localStorage.getItem(K.txns)) write(K.txns, []);
  if (!localStorage.getItem(K.disputes)) write(K.disputes, []);
}

function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function computeBadge(jobsCompleted = 0): Badge {
  if (jobsCompleted >= 200) return "Elite";
  if (jobsCompleted >= 51) return "Pro";
  if (jobsCompleted >= 11) return "Trusted";
  return "Beginner";
}

// ===== Auth =====

export interface SignupInput {
  role: Role;
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  location?: string;
  bankName?: string;
  bankCode?: string;
  accountNumber?: string;
  skills?: string[];
  companyName?: string;
}

export const api = {
  ensureSeeded,

  signup(input: SignupInput): User {
    ensureSeeded();
    const users = read<User[]>(K.users, []);
    if (users.find((u) => u.email.toLowerCase() === input.email.toLowerCase())) {
      throw new Error("An account with this email already exists");
    }
    const user: User = {
      id: uid("u"),
      role: input.role,
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      location: input.location,
      bankName: input.bankName,
      bankCode: input.bankCode,
      accountNumber: input.accountNumber,
      skills: input.skills ?? [],
      companyName: input.companyName,
      badge: input.role === "worker" ? "Beginner" : undefined,
      rating: input.role === "worker" ? 0 : undefined,
      jobsCompleted: 0,
      earnings: 0,
      pendingEarnings: 0,
      successRate: 100,
      verified: false,
    };
    write(K.users, [...users, user]);
    // store password separately (mock)
    const pwMap = read<Record<string, string>>("nf_pw", {});
    pwMap[user.email.toLowerCase()] = input.password;
    write("nf_pw", pwMap);
    write(K.session, user.id);
    return user;
  },

  login(email: string, password: string): User {
    ensureSeeded();
    const users = read<User[]>(K.users, []);
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) throw new Error("No account with this email");
    // admin shortcut
    if (user.role === "admin" && password === "admin123") {
      write(K.session, user.id); return user;
    }
    const pwMap = read<Record<string, string>>("nf_pw", {});
    if (pwMap[user.email.toLowerCase()] !== password) throw new Error("Incorrect password");
    write(K.session, user.id);
    return user;
  },

  logout() {
    if (typeof window !== "undefined") localStorage.removeItem(K.session);
  },

  currentUser(): User | null {
    ensureSeeded();
    if (typeof window === "undefined") return null;
    const id = localStorage.getItem(K.session);
    if (!id) return null;
    const users = read<User[]>(K.users, []);
    return users.find((u) => u.id === id?.replace(/^"|"$/g, "")) ?? null;
  },

  resetPassword(email: string) {
    const pwMap = read<Record<string, string>>("nf_pw", {});
    pwMap[email.toLowerCase()] = "newpass123";
    write("nf_pw", pwMap);
  },

  updateProfile(patch: Partial<User>): User {
    const users = read<User[]>(K.users, []);
    const current = this.currentUser();
    if (!current) throw new Error("Not authenticated");
    const next = users.map((u) => (u.id === current.id ? { ...u, ...patch } : u));
    write(K.users, next);
    return next.find((u) => u.id === current.id)!;
  },

  // ===== Jobs =====
  listJobs(filter?: { status?: JobStatus; category?: string; q?: string }): Job[] {
    ensureSeeded();
    let jobs = read<Job[]>(K.jobs, []);
    if (filter?.status) jobs = jobs.filter((j) => j.status === filter.status);
    if (filter?.category) jobs = jobs.filter((j) => j.category === filter.category);
    if (filter?.q) {
      const q = filter.q.toLowerCase();
      jobs = jobs.filter(
        (j) => j.title.toLowerCase().includes(q) || j.description.toLowerCase().includes(q),
      );
    }
    return jobs.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  getJob(id: string): Job | null {
    return read<Job[]>(K.jobs, []).find((j) => j.id === id) ?? null;
  },

  createJob(input: Omit<Job, "id" | "status" | "applicants" | "createdAt" | "employerId" | "employerName">): Job {
    const me = this.currentUser();
    if (!me) throw new Error("Not authenticated");
    const job: Job = {
      ...input,
      id: uid("j"),
      status: "AWAITING_PAYMENT",
      applicants: [],
      employerId: me.id,
      employerName: me.companyName || me.fullName,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    write(K.jobs, [job, ...read<Job[]>(K.jobs, [])]);
    return job;
  },

  fundJob(jobId: string): Job {
    const jobs = read<Job[]>(K.jobs, []);
    const job = jobs.find((j) => j.id === jobId);
    if (!job) throw new Error("Job not found");
    job.status = "OPEN";
    write(K.jobs, jobs);
    const me = this.currentUser();
    if (me) {
      const txns = read<Transaction[]>(K.txns, []);
      txns.unshift({
        id: uid("tx"), jobId: job.id, jobTitle: job.title,
        amount: job.budget, type: "FUND", status: "COMPLETED",
        createdAt: new Date().toISOString(),
      });
      write(K.txns, txns);
    }
    return job;
  },

  applyToJob(jobId: string): Job {
    const me = this.currentUser();
    if (!me) throw new Error("Not authenticated");
    const jobs = read<Job[]>(K.jobs, []);
    const job = jobs.find((j) => j.id === jobId);
    if (!job) throw new Error("Job not found");
    if (!job.applicants.includes(me.id)) job.applicants.push(me.id);
    write(K.jobs, jobs);
    return job;
  },

  assignWorker(jobId: string, workerId: string): Job {
    const jobs = read<Job[]>(K.jobs, []);
    const users = read<User[]>(K.users, []);
    const job = jobs.find((j) => j.id === jobId);
    const worker = users.find((u) => u.id === workerId);
    if (!job || !worker) throw new Error("Not found");
    job.workerId = workerId;
    job.workerName = worker.fullName;
    job.status = "IN_PROGRESS";
    write(K.jobs, jobs);
    return job;
  },

  uploadProof(jobId: string, proofUrl: string): Job {
    const jobs = read<Job[]>(K.jobs, []);
    const job = jobs.find((j) => j.id === jobId);
    if (!job) throw new Error("Job not found");
    job.proofUrl = proofUrl;
    write(K.jobs, jobs);
    return job;
  },

  markComplete(jobId: string): Job {
    const jobs = read<Job[]>(K.jobs, []);
    const users = read<User[]>(K.users, []);
    const job = jobs.find((j) => j.id === jobId);
    if (!job) throw new Error("Job not found");
    job.status = "COMPLETED";
    const workerCut = Math.round(job.budget * 0.85);
    const feeCut = job.budget - workerCut;
    // Update worker stats
    if (job.workerId) {
      const w = users.find((u) => u.id === job.workerId);
      if (w) {
        w.jobsCompleted = (w.jobsCompleted ?? 0) + 1;
        w.earnings = (w.earnings ?? 0) + workerCut;
        w.badge = computeBadge(w.jobsCompleted);
        write(K.users, users);
      }
    }
    write(K.jobs, jobs);
    const txns = read<Transaction[]>(K.txns, []);
    txns.unshift(
      { id: uid("tx"), jobId: job.id, jobTitle: job.title, amount: workerCut, type: "PAYOUT", status: "COMPLETED", createdAt: new Date().toISOString() },
      { id: uid("tx"), jobId: job.id, jobTitle: job.title, amount: feeCut, type: "FEE", status: "COMPLETED", createdAt: new Date().toISOString() },
    );
    write(K.txns, txns);
    return job;
  },

  rateJob(jobId: string, stars: number, review: string): Job {
    const me = this.currentUser();
    const jobs = read<Job[]>(K.jobs, []);
    const job = jobs.find((j) => j.id === jobId);
    if (!job || !me) throw new Error("Not found");
    job.rating = { stars, review, by: me.fullName };
    // update worker rating average (simplified)
    if (job.workerId) {
      const users = read<User[]>(K.users, []);
      const w = users.find((u) => u.id === job.workerId);
      if (w) {
        const prev = w.rating ?? 0;
        const n = w.jobsCompleted ?? 1;
        w.rating = +(((prev * (n - 1)) + stars) / n).toFixed(1);
        write(K.users, users);
      }
    }
    write(K.jobs, jobs);
    return job;
  },

  cancelJob(jobId: string): Job {
    const jobs = read<Job[]>(K.jobs, []);
    const job = jobs.find((j) => j.id === jobId);
    if (!job) throw new Error("Job not found");
    job.status = "CANCELLED";
    write(K.jobs, jobs);
    return job;
  },

  // ===== Disputes =====
  listDisputes(): Dispute[] { return read<Dispute[]>(K.disputes, []); },

  raiseDispute(input: Omit<Dispute, "id" | "status" | "createdAt">): Dispute {
    const d: Dispute = { ...input, id: uid("d"), status: "OPEN", createdAt: new Date().toISOString() };
    write(K.disputes, [d, ...read<Dispute[]>(K.disputes, [])]);
    const jobs = read<Job[]>(K.jobs, []);
    const job = jobs.find((j) => j.id === input.jobId);
    if (job) { job.status = "DISPUTED"; write(K.jobs, jobs); }
    return d;
  },

  resolveDispute(id: string, outcome: "RELEASE" | "REFUND" | "SPLIT"): Dispute {
    const disputes = read<Dispute[]>(K.disputes, []);
    const d = disputes.find((x) => x.id === id);
    if (!d) throw new Error("Not found");
    d.status = "RESOLVED";
    const jobs = read<Job[]>(K.jobs, []);
    const job = jobs.find((j) => j.id === d.jobId);
    if (job) {
      if (outcome === "RELEASE") job.status = "COMPLETED";
      else if (outcome === "REFUND") job.status = "REFUNDED";
      else job.status = "COMPLETED";
      write(K.jobs, jobs);
    }
    write(K.disputes, disputes);
    return d;
  },

  // ===== Transactions =====
  listTransactions(): Transaction[] { return read<Transaction[]>(K.txns, []); },

  // ===== Admin =====
  listUsers(): User[] { return read<User[]>(K.users, []); },

  analytics() {
    const users = this.listUsers();
    const jobs = this.listJobs();
    const txns = this.listTransactions();
    const revenue = txns.filter((t) => t.type === "FEE").reduce((s, t) => s + t.amount, 0);
    const volume = txns.filter((t) => t.type === "FUND").reduce((s, t) => s + t.amount, 0);
    return {
      totalUsers: users.length,
      totalWorkers: users.filter((u) => u.role === "worker").length,
      totalEmployers: users.filter((u) => u.role === "employer").length,
      totalJobs: jobs.length,
      activeJobs: jobs.filter((j) => j.status === "IN_PROGRESS" || j.status === "OPEN").length,
      activeDisputes: this.listDisputes().filter((d) => d.status === "OPEN").length,
      revenue,
      volume,
    };
  },
};

export function formatNaira(n: number) {
  return "₦" + n.toLocaleString("en-NG");
}
