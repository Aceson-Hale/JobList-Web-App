import { deleteJob, getJobs, updateJob } from "@/lib/jobs";
import { parseJobFields } from "@/lib/jobValidation";

type Context = { params: Promise<{ id: string }> };

function notFound(id: string) {
  return Response.json({ error: `Job ${id} not found` }, { status: 404 });
}

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  const job = (await getJobs()).find((job) => job.id === id);

  if (!job) {
    return notFound(id);
  }

  return Response.json(job);
}

export async function PUT(request: Request, { params }: Context) {
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid JSON body" }, { status: 400 });
  }

  const changes = parseJobFields(body, { requireTitle: false });
  if ("error" in changes) {
    return Response.json({ error: changes.error }, { status: 400 });
  }

  const job = await updateJob(id, changes);
  if (!job) {
    return notFound(id);
  }

  return Response.json(job);
}

export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params;

  if (!(await deleteJob(id))) {
    return notFound(id);
  }

  return new Response(null, { status: 204 });
}
