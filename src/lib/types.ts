export type Role = "worker" | "employer" | "admin";

export type Badge = "Beginner" | "Trusted" | "Pro" | "Elite";

export type JobStatus =
  | "AWAITING_PAYMENT"
  | "OPEN"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "DISPUTED"
  | "REFUNDED"
  | "CANCELLED";

export interface User {
  id: string;
  role: Role;
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  avatar?: string;
  // worker
  skills?: string[];
  bankName?: string;
  bankCode?: string;
  accountNumber?: string;
  badge?: Badge;
  rating?: number;
  jobsCompleted?: number;
  successRate?: number;
  earnings?: number;
  pendingEarnings?: number;
  verified?: boolean;
  // employer
  companyName?: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  category: string;
  budget: number;
  deadline: string;
  location: string;
  status: JobStatus;
  employerId: string;
  employerName: string;
  employerAvatar?: string;
  workerId?: string;
  workerName?: string;
  applicants: string[];
  createdAt: string;
  proofUrl?: string;
  rating?: { stars: number; review: string; by: string };
}

export interface Dispute {
  id: string;
  jobId: string;
  jobTitle: string;
  raisedBy: string;
  reason: string;
  description: string;
  status: "OPEN" | "RESOLVED";
  createdAt: string;
  evidence?: string[];
}

export interface Transaction {
  id: string;
  jobId: string;
  jobTitle: string;
  amount: number;
  type: "FUND" | "PAYOUT" | "FEE" | "REFUND";
  status: "PENDING" | "COMPLETED" | "FAILED";
  createdAt: string;
}

export const CATEGORIES = [
  "Delivery",
  "Errands",
  "Tutoring",
  "Tech Support",
  "Content Creation",
  "Social Media",
  "Event Help",
  "Cleaning",
  "Design",
] as const;
