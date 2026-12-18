import type { Metadata } from "next";
import Link from "next/link";
import { getJobs, type Job } from "@/lib/jobs";
import JobView from "./JobView";
import styles from "./jobs.module.css";

export const metadata: Metadata = {
  title: "Jobs · FixList",
};

export default async function JobsPage() {
  const jobs: Job[] = await getJobs();

  return (
    <main className={styles.page}>
      <div className="container">
        <Link href="/" className={styles.back}>
          ← Back to FixList
        </Link>
        <h1 className={styles.heading}>All jobs</h1>

        <JobView jobs={jobs} />
      </div>
    </main>
  );
}
