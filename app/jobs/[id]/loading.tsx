// Shown while app/jobs/[id]/page.tsx awaits params and fetches the job.
// Next.js wraps the page in <Suspense fallback={<Loading />}> for us.
//
// A skeleton in the same shape and position as the detail page (back link,
// status pill, title, then Job / Client / Price rows), so the real content
// replaces it without the layout jumping. Server component: no "use client".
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
          <div className="skeleton skeleton-back" />
          <div className="skeleton skeleton-pill" />
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-title skeleton-title--short" />

          <div className="skeleton-rows">
            {["Job", "Client", "Price"].map((label, i) => (
              <div key={label} className="skeleton-row">
                <div className="skeleton skeleton-label" />
                <div
                  className="skeleton skeleton-value"
                  style={{ width: ["6rem", "9rem", "4.5rem"][i] }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

const skeletonCss = `
  .skeleton-page {
    padding: 40px 0 72px;
  }

  .skeleton {
    border-radius: 6px;
    background: linear-gradient(
      90deg,
      var(--surface) 0%,
      var(--border) 50%,
      var(--surface) 100%
    );
    background-size: 200% 100%;
    animation: skeleton-shimmer 1.4s ease-in-out infinite;
  }

  /* Each block is sized like the text it stands in for. */
  .skeleton-back {
    width: 5.5rem;
    height: 0.9rem;
    margin-bottom: 24px;
  }

  .skeleton-pill {
    width: 5.5rem;
    height: 1.6rem;
    border-radius: 999px;
    margin-bottom: 14px;
  }

  .skeleton-title {
    width: min(28rem, 90%);
    height: 2.1rem;
    border-radius: 8px;
    margin-bottom: 10px;
  }

  .skeleton-title--short {
    width: min(16rem, 60%);
    margin-bottom: 32px;
  }

  .skeleton-rows {
    display: grid;
    gap: 18px;
  }

  .skeleton-row {
    display: grid;
    gap: 8px;
  }

  .skeleton-label {
    width: 3.5rem;
    height: 0.75rem;
    opacity: 0.7;
  }

  .skeleton-value {
    height: 1.1rem;
  }

  .skeleton-sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  @keyframes skeleton-shimmer {
    from { background-position: 100% 0; }
    to { background-position: -100% 0; }
  }

  /* No shimmer for people who've asked their system for less motion. */
  @media (prefers-reduced-motion: reduce) {
    .skeleton {
      animation: none;
      background: var(--border);
    }
  }
`;
