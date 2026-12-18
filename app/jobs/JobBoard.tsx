"use client";

import Link from "next/link";
import type { Job } from "@/lib/types";
import { priorityLabels, statusLabels, statusOrder } from "./jobLabels";
import styles from "./JobBoard.module.css";

export default function JobBoard({ jobs }: { jobs: Job[] }) {
  return (
    <div className={styles.board}>
      {statusOrder.map((status) => {
        const columnJobs = jobs.filter((job) => job.status === status);
        return (
          <section key={status} className={styles.column}>
            <h2 className={styles.columnHeading}>
              <span className={`${styles.badge} ${styles[status]}`}>
                {statusLabels[status]}
              </span>
              <span className={styles.count}>{columnJobs.length}</span>
            </h2>
            {columnJobs.length === 0 ? (
              <p className={styles.empty}>No jobs</p>
            ) : (
              columnJobs.map((job) => (
                <article key={job.id} className={styles.card}>
                  <span className={styles.id}>{job.id}</span>
                  <h3 className={styles.title}>
                    <Link href={`/jobs/${job.id}`} prefetch={false}>
                      {job.title}
                    </Link>
                  </h3>
                  <dl className={styles.meta}>
                    <div>
                      <dt>Priority</dt>
                      <dd className={styles[`priority-${job.priority}`]}>
                        {priorityLabels[job.priority]}
                      </dd>
                    </div>
                    <div>
                      <dt>Assignee</dt>
                      <dd>{job.assignee}</dd>
                    </div>
                  </dl>
                </article>
              ))
            )}
          </section>
        );
      })}
    </div>
  );
}
