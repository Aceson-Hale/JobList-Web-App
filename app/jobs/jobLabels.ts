import type { Job } from "@/lib/types";

// Shared by JobView, JobList and JobBoard.

export const statusOrder: Job["status"][] = [
  "quoted",
  "scheduled",
  "in-progress",
  "done",
];

export const statusLabels: Record<Job["status"], string> = {
  quoted: "Quoted",
  scheduled: "Scheduled",
  "in-progress": "In progress",
  done: "Done",
};

export const priorityLabels: Record<Job["priority"], string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
