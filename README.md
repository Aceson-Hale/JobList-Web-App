# FixList

## What it is

FixList is a job tracker for my handyman business. It keeps every repair job in one place, from the first quote through scheduling and the work itself to done, along with the client, the price and who is assigned, so nothing slips through the cracks. It's built with Next.js (App Router) and TypeScript, styled with plain CSS.

## Live link and running it locally

**Live site:** _not deployed yet: the Vercel link goes here._

To run it on your own computer you need [Node.js](https://nodejs.org) (the LTS version).

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). To check a production build, run `npm run build`.

## Features

Each item from the course rubric, and where it lives in the code:

| # | Rubric item | Where it lives |
|---|---|---|
| 1 | App Router scaffold: TypeScript, `app/` directory, 3+ routes | `app/` with four pages: `/` (`app/page.tsx`), `/jobs` (`app/jobs/page.tsx`), `/jobs/[id]` (`app/jobs/[id]/page.tsx`), `/about` (`app/about/page.tsx`); `tsconfig.json` |
| 2 | API route (GET), JSON the app consumes | `app/api/jobs/route.ts` (GET list, POST) and `app/api/jobs/[id]/route.ts` (GET one, PUT, DELETE). The homepage cards (`app/page.tsx`) and the job detail page fetch from it. |
| 3 | Server-rendered list | `app/jobs/page.tsx` is an async server component with no `useEffect`; it loads the jobs on the server and passes them to `JobView`. |
| 4 | Client filter and sort | `app/jobs/JobView.tsx` (`"use client"`): filter by status, sort by price, client, recent or manual order, list or board view |
| 5 | Dynamic detail route | `app/jobs/[id]/page.tsx`, linked from every row in `app/jobs/JobList.tsx`, every card in `app/jobs/JobBoard.tsx` and the homepage cards |
| 6 | Full CRUD | **Create:** the add-job form (`app/jobs/AddJobForm.tsx`) calls a Server Action (`app/jobs/actions.ts`); `POST /api/jobs` also exists. **Update:** `app/jobs/EditJobForm.tsx` and double-click rename in `app/jobs/JobList.tsx` (`PUT`). **Delete:** the Delete button in `app/jobs/JobList.tsx` (`DELETE`). |
| 7 | Shared layout, loading.tsx, error.tsx | `app/layout.tsx` with the nav in `app/Nav.tsx`; `app/jobs/[id]/loading.tsx` (skeleton) and `app/jobs/[id]/error.tsx` (error screen with Try again) |
| 8 | Deployed to Vercel | See the live link above. |
| 9 | Four-states fetch widget | `app/components/TipWidget.tsx` ("Handyman Tip of the Day" on the homepage) and its API, `app/api/tips/route.ts`. Demo buttons show loading, error, empty and data on demand. |
| 10 | Security review | The "Security review" section below |
| 11 | Consistent TypeScript types | `lib/types.ts` holds the one `Job` interface (and `Tip`); every page, component and `lib/` file imports it from there. |
| 12 | Advanced feature | **Server Action:** `app/jobs/actions.ts`, used to add jobs. **Suspense:** `app/layout.tsx` wraps the nav in `<Suspense>`, and `app/jobs/[id]/loading.tsx` is the detail page's Suspense fallback. |

Also included: an active-page highlight and a mobile ☰ menu in the nav, empty states on the job list, drag-to-reorder, and saving the job list in the browser.

## Security review

- **Text is escaped automatically.** Everything the app shows (job titles, client names, tips) is rendered with React's `{ }`, which turns characters like `<` and `>` into plain text. A job titled `<script>alert(1)</script>` just shows up as those characters; it can't run.
- **No raw HTML.** The app doesn't use `dangerouslySetInnerHTML` anywhere; I confirmed it by searching every file in `app/` and `lib/` (no `innerHTML` or `eval` either). If it ever needs to show HTML, anything a user typed must be sanitized first, for example with [DOMPurify](https://github.com/cure53/DOMPurify).
- **Input is checked on the server.** The add-job Server Action checks every field on the server (title required, price must be a number), not just in the form. That matters because a Server Action can be called directly, without the form. The API routes check their input the same way (`lib/jobValidation.ts`).
- **No secrets.** The app uses no API keys or passwords, and nothing is prefixed with `NEXT_PUBLIC_` (that prefix would send a value to every visitor's browser). `.env*` files are listed in `.gitignore`, so a secret added later wouldn't be committed by accident.

## Known limits

- **Jobs aren't stored in a database yet.** The server keeps jobs in memory, so they reset whenever the server restarts; on Vercel that happens often.
- **Your changes live in your browser.** To make the live site usable anyway, the job list saves to your browser's `localStorage`. Adds, edits and deletes survive a refresh, but they stay on that one device and browser and aren't shared with anyone else.
- **Some pages only see the server's data.** The homepage cards and the job detail pages read from the server, so a job added or edited in your browser can show "Job not found" or its old details there.
- **No login.** Anyone with the link can view and change jobs.

These go away in Week 6, when a real database replaces the in-memory store.
