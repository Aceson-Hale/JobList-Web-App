"use server";

// A Server Action is an async function that always runs on the server but
// can be called straight from a client component, like a built-in POST API.

import { revalidatePath } from "next/cache";
import { addJob as addJobToStore } from "@/lib/jobs";
import { parseJobFields } from "@/lib/jobValidation";
import type { Job } from "@/lib/types";

// What addJob sends back to the form: the saved job, or a message to show.
export type AddJobResult =
  | { ok: true; job: Job }
  | { ok: false; error: string };

// Called by the add-job form (AddJobForm.tsx). Anyone can POST to a Server
// Action directly, not just through the form, so every check happens here.
export async function addJob(formData: FormData): Promise<AddJobResult> {
  const title = String(formData.get("title") ?? "").trim();
  const client = String(formData.get("client") ?? "").trim();
  const priceText = String(formData.get("price") ?? "").trim();

  if (title === "") {
    return { ok: false, error: "Title is required." };
  }

  // Price is optional (empty means $0), but if given it must be a number.
  const price = priceText === "" ? 0 : Number(priceText);
  if (!Number.isFinite(price)) {
    return { ok: false, error: "Price must be a number." };
  }

  // The same rules the API route uses (for example, no negative prices).
  const fields = parseJobFields({ title, client, price }, { requireTitle: true });
  if ("error" in fields) {
    return { ok: false, error: `Invalid job: ${fields.error}.` };
  }

  const job = await addJobToStore({ ...fields, title });

  // Re-render /jobs on the server so its list includes the new job.
  revalidatePath("/jobs");

  return { ok: true, job };
}
