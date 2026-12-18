import styles from "../jobs.module.css";

// Shown while app/jobs/[id]/page.tsx awaits params and fetches the job.
// Next.js wraps the page in <Suspense fallback={<Loading />}> for us.
export default function Loading() {
  return (
    <main className={styles.page}>
      <div className="container">
        <p>Loading job…</p>
      </div>
    </main>
  );
}
