"use client";

import { useEffect, useState } from "react";
import type { Job } from "@/lib/types";
import AddJobForm from "./AddJobForm";
import JobBoard from "./JobBoard";
import JobList from "./JobList";
import { statusLabels, statusOrder } from "./jobLabels";
import styles from "./jobs.module.css";

type Filter = "all" | Job["status"];
// "manual" keeps the order of the jobs array, which drag-to-reorder changes.
type Sort = "price" | "client" | "recent" | "manual";

const STORAGE_KEY = "jobs";
type View = "list" | "board";

const filterOptions: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  ...statusOrder.map((status) => ({ value: status, label: statusLabels[status] })),
];

const sortOptions: { value: Sort; label: string }[] = [
  { value: "price", label: "Price" },
  { value: "client", label: "Client" },
  { value: "recent", label: "Recent" },
  { value: "manual", label: "Manual" },
];

const viewOptions: { value: View; label: string }[] = [
  { value: "list", label: "List" },
  { value: "board", label: "Board" },
];

function applyFilterAndSort(
  jobs: Job[],
  filter: Filter,
  sort: Sort,
): Job[] {
  const filtered =
    filter === "all" ? jobs : jobs.filter((job) => job.status === filter);

  // Copy before sorting: .sort() changes the array in place, and `jobs` is a prop.
  return [...filtered].sort((a, b) => {
    switch (sort) {
      case "price":
        return b.price - a.price; // highest first
      case "client":
        return a.client.localeCompare(b.client); // A–Z
      case "recent":
        // Newest first. Ids are numbered in order, so a higher id is a newer job.
        return b.id.localeCompare(a.id, undefined, { numeric: true });
      case "manual":
        return 0; // sort is stable, so this keeps the array order
    }
  });
}

// The next free id in this browser's list: highest JOB number + 1.
function nextLocalId(jobs: Job[]): string {
  const highest = Math.max(
    0,
    ...jobs.map((job) => Number(job.id.replace(/\D/g, "")) || 0),
  );
  return `JOB-${String(highest + 1).padStart(3, "0")}`;
}

export default function JobView({ jobs }: { jobs: Job[] }) {
  // The server's list is the starting value; jobs added with the form are
  // appended here, so the list updates without fetching again.
  const [allJobs, setAllJobs] = useState<Job[]>(jobs);
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("price");
  const [view, setView] = useState<View>("list");
  // Becomes true once the saved jobs have been read, so the save effect
  // doesn't overwrite them with the server's list on the first render.
  const [hasLoadedSaved, setHasLoadedSaved] = useState(false);

  // On mount: replace the server's list with the saved one, if there is one.
  // localStorage only exists in the browser, so it can't be read during the
  // server render; reading it here, after hydration, is the intended use of
  // setState in an effect, so the lint rule is switched off for that line.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (Array.isArray(parsed)) setAllJobs(parsed as Job[]);
      }
    } catch {
      // Missing, blocked or corrupt storage: keep the server's list.
    }
    setHasLoadedSaved(true);
  }, []);

  // Whenever the jobs change: save them.
  useEffect(() => {
    if (!hasLoadedSaved) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allJobs));
    } catch {
      // Storage full or blocked: the page keeps working, it just won't remember.
    }
  }, [allJobs, hasLoadedSaved]);

  const visibleJobs = applyFilterAndSort(allJobs, filter, sort);

  function handleAdd(job: Job) {
    setAllJobs((current) => {
      // On Vercel each server copy numbers jobs from its own short-lived
      // memory, so the id it returns may already be in this browser's list.
      // Ids must be unique (they're React keys and /jobs/[id] links).
      if (!current.some((existing) => existing.id === job.id)) {
        return [...current, job];
      }
      return [...current, { ...job, id: nextLocalId(current) }];
    });
  }

  function handleUpdate(updated: Job) {
    setAllJobs((current) =>
      current.map((job) => (job.id === updated.id ? updated : job)),
    );
  }

  function handleDelete(id: string) {
    setAllJobs((current) => current.filter((job) => job.id !== id));
  }

  // The add-job form is always on the page (AddJobForm, id="add-job"), so the
  // empty state's button scrolls to it and puts the cursor in its first field.
  function focusAddForm() {
    const form = document.getElementById("add-job");
    form?.scrollIntoView({ behavior: "smooth", block: "start" });
    form?.querySelector("input")?.focus({ preventScroll: true });
  }

  // Moves the dragged job to where the target job is, then switches to
  // Manual sort so the new order is what's shown. If a sort is active, start
  // from the order on screen (all jobs, sorted) so the drop lands where the
  // user sees it, not where the job happens to sit in the stored array.
  function handleReorder(draggedId: string, targetId: string) {
    setAllJobs((current) => {
      const base =
        sort === "manual" ? current : applyFilterAndSort(current, "all", sort);
      const from = base.findIndex((job) => job.id === draggedId);
      const to = base.findIndex((job) => job.id === targetId);
      if (from === -1 || to === -1) return current;
      const next = [...base];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    setSort("manual");
  }

  return (
    <>
      <AddJobForm onAdd={handleAdd} />

      <div className={styles.toolbar}>
        <ButtonGroup
          label="Filter"
          options={filterOptions}
          value={filter}
          onChange={setFilter}
        />
        <ButtonGroup
          label="Sort"
          options={sortOptions}
          value={sort}
          onChange={setSort}
        />
        <ButtonGroup
          label="View"
          options={viewOptions}
          value={view}
          onChange={setView}
        />
      </div>

      {allJobs.length === 0 ? (
        // No jobs at all: a centered card instead of a blank area.
        <div className={styles.empty}>
          <h2 className={styles.emptyTitle}>No jobs yet</h2>
          <p className={styles.emptyText}>
            Add your first job to start tracking it from quote to done.
          </p>
          <button
            type="button"
            className="button button--primary"
            onClick={focusAddForm}
          >
            Add a job
          </button>
        </div>
      ) : visibleJobs.length === 0 ? (
        // There are jobs, but the status filter hides all of them.
        <p className={styles.noMatch} role="status">
          No jobs match this filter.
        </p>
      ) : view === "list" ? (
        <JobList
          jobs={visibleJobs}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
          onReorder={handleReorder}
        />
      ) : (
        <JobBoard jobs={visibleJobs} />
      )}
    </>
  );
}

function ButtonGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className={styles.group} role="group" aria-label={label}>
      <span className={styles.groupLabel}>{label}</span>
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            className={`${styles.toggle} ${isActive ? styles.toggleActive : ""}`}
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
