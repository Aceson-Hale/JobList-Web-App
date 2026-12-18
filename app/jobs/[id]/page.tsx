import { headers } from "next/headers";
import Link from "next/link";
import type { Job } from "@/lib/types";
import { currency, statusLabels } from "../jobLabels";
import styles from "../jobs.module.css";

// loading.tsx in this folder wraps this page in <Suspense>, which Cache
// Components requires before a page can await params at the top level.
export default async function JobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = await fetchJob(id);

  return (
    <main className={styles.page}>
      <div className="container">
        <Link href="/jobs" className={styles.back}>
          ← All jobs
        </Link>

        {job ? (
          <article>
            <header>
              <p>
                <span className={`status status--${job.status}`}>
                  {statusLabels[job.status]}
                </span>
              </p>
              <h1 className={styles.heading}>{job.title}</h1>
            </header>
            <dl>
              <dt>Job</dt>
              <dd>{job.id}</dd>
              <dt>Client</dt>
              <dd>{job.client}</dd>
              <dt>Price</dt>
              <dd>{currency.format(job.price)}</dd>
            </dl>
          </article>
        ) : (
          <section>
            <h1 className={styles.heading}>Job not found</h1>
            <p>There is no job with the id {id}.</p>
          </section>
        )}
      </div>
    </main>
  );
}

// Server-side fetch needs an absolute URL. Build it from the incoming request,
// so it works on whatever host and port the dev server is using.
async function fetchJob(id: string): Promise<Job | null> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  const url = `${protocol}://${host}/api/jobs/${encodeURIComponent(id)}`;

  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return (await res.json()) as Job;
  } catch {
    return null;
  }
}
