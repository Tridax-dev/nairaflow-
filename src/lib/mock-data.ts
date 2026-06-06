import type { Job, Transaction, Dispute } from "./types";

export const seedJobs: Job[] = [
  {
    id: "j1",
    title: "Grocery Shopping & Delivery",
    description:
      "Pick up weekly groceries from Spar Lekki and deliver to Ikoyi. Detailed list will be provided. Must have own transport.",
    category: "Errands",
    budget: 8500,
    deadline: "2026-05-25",
    location: "Lekki, Lagos",
    status: "OPEN",
    employerId: "e1",
    employerName: "Tunde A.",
    applicants: [],
    createdAt: "2026-05-20",
  },
  {
    id: "j2",
    title: "JS/React Basics Coaching",
    description:
      "Help a beginner understand props and state for a simple weather app project. 2 sessions, 1hr each over Google Meet.",
    category: "Tutoring",
    budget: 15000,
    deadline: "2026-05-28",
    location: "Remote",
    status: "OPEN",
    employerId: "e2",
    employerName: "Sarah O.",
    applicants: [],
    createdAt: "2026-05-19",
  },
  {
    id: "j3",
    title: "Video Editing for TikTok",
    description:
      "Edit a 60-second vlog with captions and transitions. Raw footage will be sent via WeTransfer.",
    category: "Content Creation",
    budget: 5000,
    deadline: "2026-05-23",
    location: "Remote",
    status: "OPEN",
    employerId: "e3",
    employerName: "David E.",
    applicants: [],
    createdAt: "2026-05-20",
  },
  {
    id: "j4",
    title: "Flyer Distribution (Yaba area)",
    description:
      "Distribute 500 flyers around Yaba market and University of Lagos campus. Flyers will be provided.",
    category: "Errands",
    budget: 12000,
    deadline: "2026-05-30",
    location: "Yaba, Lagos",
    status: "OPEN",
    employerId: "e4",
    employerName: "Bola K.",
    applicants: [],
    createdAt: "2026-05-18",
  },
  {
    id: "j5",
    title: "Instagram Carousel Design (5 slides)",
    description:
      "Design a 5-slide carousel for a skincare brand launch. Brand guidelines provided.",
    category: "Design",
    budget: 10000,
    deadline: "2026-05-26",
    location: "Remote",
    status: "OPEN",
    employerId: "e5",
    employerName: "Glow Skincare",
    applicants: [],
    createdAt: "2026-05-21",
  },
  {
    id: "j6",
    title: "Event Setup Helper (Saturday)",
    description:
      "Help set up chairs and decor for a small birthday event. 4 hours, lunch provided.",
    category: "Event Help",
    budget: 7500,
    deadline: "2026-05-24",
    location: "Ikeja, Lagos",
    status: "OPEN",
    employerId: "e6",
    employerName: "Ada N.",
    applicants: [],
    createdAt: "2026-05-21",
  },
];

export const seedTransactions: Transaction[] = [];
export const seedDisputes: Dispute[] = [];
