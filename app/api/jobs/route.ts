import { addJob, getJobs, type NewJob } from "@/lib/jobs";
import { parseJobFields } from "@/lib/jobValidation";

export async function GET() {
  return Response.json(await getJobs());
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid JSON body" }, { status: 400 });
  }

  const input = parseJobFields(body, { requireTitle: true });
  if ("error" in input) {
    return Response.json({ error: input.error }, { status: 400 });
  }

  // requireTitle guarantees input.title is set.
  const job = await addJob(input as NewJob);
  return Response.json(job, { status: 201 });
}
