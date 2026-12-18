'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Job } from "@/lib/types";
import TipWidget from "./components/TipWidget";

const statusLabels: Record<Job["status"], string> = {
  quoted: "Quoted",
  scheduled: "Scheduled",
  "in-progress": "In progress",
  done: "Done",
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export default function Home() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/jobs", { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }
        return res.json() as Promise<Job[]>;
      })
      .then((data) => setJobs(data))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  return (
    <>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link href="/" className="brand">
            FixList
          </Link>
          <span className="tagline">every job, from quote to done.</span>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container">
            <h1>Keep every repair job on track.</h1>
            <p className="hero__subhead">
              FixList tracks each job from the first quote to the final
              invoice, so nothing falls through the cracks.
            </p>
            <Link href="/jobs#add-job" className="button button--primary">
              Add a job
            </Link>
          </div>
        </section>

        <section className="jobs" aria-labelledby="jobs-heading">
          <div className="container">
            <h2 id="jobs-heading">This week&apos;s jobs</h2>
            {isLoading && <p className="jobs-message">Loading jobs…</p>}
            {error && (
              <p className="jobs-message jobs-message--error" role="alert">
                Couldn&apos;t load jobs: {error}
              </p>
            )}
            <ul className="job-list">
              {jobs.map((job) => (
                <li key={job.id} className="job-card">
                  <div className="job-card__top">
                    <span className="job-card__id">{job.id}</span>
                    <span className={`status status--${job.status}`}>
                      {statusLabels[job.status]}
                    </span>
                  </div>
                  <h3 className="job-card__title">
                    {/* The link stretches over the whole card (see globals.css). */}
                    <Link href={`/jobs/${job.id}`} prefetch={false}>
                      {job.title}
                    </Link>
                  </h3>
                  <dl className="job-card__meta">
                    <div>
                      <dt>Client</dt>
                      <dd>{job.client}</dd>
                    </div>
                    <div>
                      <dt>Price</dt>
                      <dd>{currency.format(job.price)}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
            <Link href="/jobs" className="jobs__more">
              Manage all jobs →
            </Link>
          </div>
        </section>

        <div className="container">
          <TipWidget />
        </div>
      </main>

      <footer className="site-footer">
        <div className="container">
          <p>&copy; 2026 FixList. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
