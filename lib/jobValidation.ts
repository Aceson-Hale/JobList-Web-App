import type { JobChanges } from "./jobs";
import type { Job } from "./types";

const statuses: Job["status"][] = ["quoted", "scheduled", "in-progress", "done"];
const priorities: Job["priority"][] = ["low", "medium", "high"];

// Checks a JSON request body field by field, for POST (title required) and
// PUT (everything optional). Any field that is present must have the right type.
export function parseJobFields(
  body: unknown,
  { requireTitle }: { requireTitle: boolean },
): JobChanges | { error: string } {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { error: requireTitle ? "title required" : "body must be a JSON object" };
  }
  const data = body as Record<string, unknown>;
  const fields: JobChanges = {};

  if (data.title !== undefined || requireTitle) {
    if (typeof data.title !== "string" || data.title.trim() === "") {
      return { error: "title required" };
    }
    fields.title = data.title.trim();
  }
  if (data.client !== undefined) {
    if (typeof data.client !== "string") return { error: "client must be a string" };
    fields.client = data.client.trim();
  }
  if (data.assignee !== undefined) {
    if (typeof data.assignee !== "string") return { error: "assignee must be a string" };
    fields.assignee = data.assignee.trim();
  }
  if (data.price !== undefined) {
    if (typeof data.price !== "number" || !Number.isFinite(data.price) || data.price < 0) {
      return { error: "price must be a non-negative number" };
    }
    fields.price = data.price;
  }
  if (data.status !== undefined) {
    if (!statuses.includes(data.status as Job["status"])) {
      return { error: `status must be one of: ${statuses.join(", ")}` };
    }
    fields.status = data.status as Job["status"];
  }
  if (data.priority !== undefined) {
    if (!priorities.includes(data.priority as Job["priority"])) {
      return { error: `priority must be one of: ${priorities.join(", ")}` };
    }
    fields.priority = data.priority as Job["priority"];
  }

  return fields;
}
