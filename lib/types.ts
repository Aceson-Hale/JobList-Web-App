// The app's shared types: pages, components, API routes and lib/ all import
// from here ("@/lib/types", or "./types" inside lib/). One definition each.
export interface Job {
  id: string;
  title: string;
  status: "quoted" | "scheduled" | "in-progress" | "done";
  priority: "low" | "medium" | "high";
  client: string;
  assignee: string;
  price: number;
}

// One handyman tip, as returned by GET /api/tips.
export interface Tip {
  id: number;
  text: string;
}
