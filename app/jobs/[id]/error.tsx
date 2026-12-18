"use client"; // Error boundaries must be Client Components: the button needs onClick.

import Link from "next/link";

// Shown when app/jobs/[id]/page.tsx throws while rendering. Next.js wraps the
// page (and loading.tsx) in a React error boundary and renders this instead.
//
// Props in this Next.js version:
// - error: whatever was thrown. It may not be an Error, so narrow it first.
// - retry(): re-fetches and re-renders the page. Right for a failed load.
// - reset(): re-renders WITHOUT re-fetching, so a failed fetch would just fail
//   again. Not used here.
export default function JobError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const message =
    error instanceof Error && error.message
      ? error.message
      : "Something went wrong while loading this job.";

  return (
    <main className="job-error-page">
      <style>{errorCss}</style>
      <div className="container">
        <div className="job-error" role="alert">
          <span className="job-error__badge">Error</span>
          <h1 className="job-error__title">This job couldn&apos;t load.</h1>
          <p className="job-error__message">{message}</p>

          <div className="job-error__actions">
            <button
              type="button"
              className="button button--primary"
              onClick={() => retry()}
            >
              Try again
            </button>
            <Link href="/jobs" className="job-error__back">
              ← Back to all jobs
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

// Same spacing, radius and muted palette as loading.tsx, so switching from
// the skeleton to this screen doesn't jump or shout.
const errorCss = `
  .job-error-page {
    padding: 40px 0 72px;
  }

  .job-error {
    max-width: 36rem;
    padding: 28px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--surface);
  }

  .job-error__badge {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 999px;
    background: var(--border);
    color: var(--muted);
    font-size: 0.8rem;
    font-weight: 600;
    margin-bottom: 14px;
  }

  .job-error__title {
    margin: 0 0 10px;
    font-size: 1.75rem;
    line-height: 1.2;
  }

  .job-error__message {
    margin: 0 0 24px;
    color: var(--muted);
    line-height: 1.6;
    overflow-wrap: anywhere;
  }

  .job-error__actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 20px;
  }

  .job-error__back {
    color: var(--muted);
    font-weight: 600;
  }

  .job-error__back:hover {
    color: var(--accent);
  }
`;
