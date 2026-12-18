export interface Job {
  id: string;
  title: string;
  status: "quoted" | "scheduled" | "in-progress" | "done";
  priority: "low" | "medium" | "high";
  client: string;
  assignee: string;
  price: number;
}

// The fields a caller supplies when creating a job. Only the title is required;
// addJob fills in the id and defaults for the rest.
export type NewJob = Pick<Job, "title"> & Partial<Omit<Job, "id" | "title">>;

// The fields a caller may change on an existing job. All are optional.
export type JobChanges = Partial<Omit<Job, "id">>;

// The starting data. Jobs added with addJob live in memory only, so they are
// lost when the dev server restarts.
const seedJobs: Job[] = [
  {
    id: "JOB-001",
    title: "Fix leaky kitchen faucet",
    status: "done",
    priority: "low",
    client: "Smith",
    assignee: "Marco",
    price: 120,
  },
  {
    id: "JOB-002",
    title: "Patch drywall in hallway",
    status: "in-progress",
    priority: "medium",
    client: "Johnson",
    assignee: "Priya",
    price: 250,
  },
  {
    id: "JOB-003",
    title: "Install ceiling fan",
    status: "scheduled",
    priority: "medium",
    client: "Garcia",
    assignee: "Marco",
    price: 180,
  },
  {
    id: "JOB-004",
    title: "Rebuild back deck steps",
    status: "quoted",
    priority: "high",
    client: "Lee",
    assignee: "Dana",
    price: 900,
  },
];

// The only copy of the job list, shared by every route and page. Next.js can
// load this file more than once in development (separately per route, and again
// after each hot reload), so the array is kept on globalThis to make sure they
// all read and write the same one.
const store = globalThis as typeof globalThis & { __fixlistJobs?: Job[] };
export const jobs: Job[] = (store.__fixlistJobs ??= [...seedJobs]);

// Async so callers don't change when this becomes a real database query.
export async function getJobs(): Promise<Job[]> {
  return jobs;
}

// JOB-004 -> JOB-005. Uses the highest existing number, so ids stay unique
// even if jobs are ever removed.
function nextJobId(): string {
  const highest = Math.max(
    0,
    ...jobs.map((job) => Number(job.id.replace("JOB-", "")) || 0),
  );
  return `JOB-${String(highest + 1).padStart(3, "0")}`;
}

export async function addJob(input: NewJob): Promise<Job> {
  const job: Job = {
    id: nextJobId(),
    title: input.title,
    status: input.status ?? "quoted",
    priority: input.priority ?? "medium",
    client: input.client ?? "",
    assignee: input.assignee ?? "Unassigned",
    price: input.price ?? 0,
  };
  jobs.push(job);
  return job;
}

// Returns the updated job, or null if no job has that id.
export async function updateJob(
  id: string,
  changes: JobChanges,
): Promise<Job | null> {
  const job = jobs.find((job) => job.id === id);
  if (!job) return null;
  Object.assign(job, changes);
  return { ...job };
}

// Returns false if no job has that id.
export async function deleteJob(id: string): Promise<boolean> {
  const index = jobs.findIndex((job) => job.id === id);
  if (index === -1) return false;
  jobs.splice(index, 1);
  return true;
}
