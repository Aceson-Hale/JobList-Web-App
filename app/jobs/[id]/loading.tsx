// Shown while app/jobs/[id]/page.tsx awaits params and fetches the job.
// Next.js wraps the page in <Suspense fallback={<Loading />}> for us.
//
// Same structure as the job detail card: back link, status pill, title bar,
// then Job / Client / Price rows. Each placeholder sits in a box exactly as
// tall as the real line it stands in for, so the job replaces it in place.
// Server component: no "use client".
const rows = [
  { label: "Job", width: "5.5rem" },
  { label: "Client", width: "8rem" },
  { label: "Price", width: "4rem" },
];

export default function Loading() {
  return (
    <main className="skeleton-page">
      <style>{skeletonCss}</style>
      <div className="container">
        {/* Screen readers get one short message instead of empty shapes. */}
        <p role="status" className="skeleton-sr-only">
          Loading job…
        </p>

        <div aria-hidden="true">
          <div className="skeleton-line skeleton-line--back">
            <span className="skeleton" style={{ width: "4rem" }} />
          </div>

          <div className="skeleton-line skeleton-line--pill">
            <span className="skeleton skeleton--pill" />
          </div>

          <div className="skeleton-line skeleton-line--title">
            <span className="skeleton skeleton--title" />
          </div>

          {rows.map((row) => (
            <div key={row.label}>
              <div className="skeleton-line skeleton-line--label">
                <span className="skeleton skeleton--label" />
              </div>
              <div className="skeleton-line skeleton-line--value">
                <span className="skeleton" style={{ width: row.width }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

// Heights and gaps copied from the real page (jobs.module.css + globals.css).
const skeletonCss = `
  .skeleton-page {
    padding: 40px 0 72px;
  }

  /* A box the height of one real line, with the placeholder centered in it. */
  .skeleton-line {
    display: flex;
    align-items: center;
  }

  /* The real back link is inline, so it sits 2px down in its line. */
  .skeleton-line--back  { height: 22px; margin: 2px 0 15px; }
  .skeleton-line--pill  { height: 27px; }
  .skeleton-line--title { height: 48px; margin-bottom: 24px; }
  .skeleton-line--label { height: 24px; }
  .skeleton-line--value { height: 24px; }

  /* Low-opacity tint of the text color: reads as "text goes here", in both
     light and dark mode, without looking like a broken grey box. */
  .skeleton {
    display: block;
    height: 14px;
    border-radius: 6px;
    background: color-mix(in srgb, var(--foreground) 9%, transparent);
    animation: skeleton-pulse 1.6s ease-in-out infinite;
  }

  .skeleton--pill {
    width: 5.5rem;
    height: 27px;
    border-radius: 999px;
  }

  .skeleton--title {
    width: min(26rem, 85%);
    height: 32px;
    border-radius: 8px;
    background: color-mix(in srgb, var(--foreground) 12%, transparent);
  }

  .skeleton--label {
    width: 3rem;
    height: 11px;
    background: color-mix(in srgb, var(--foreground) 6%, transparent);
  }

  .skeleton-sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  /* A slow fade, not a spinner. */
  @keyframes skeleton-pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }

  /* Hold still for people who've asked their system for less motion. */
  @media (prefers-reduced-motion: reduce) {
    .skeleton { animation: none; }
  }
`;
