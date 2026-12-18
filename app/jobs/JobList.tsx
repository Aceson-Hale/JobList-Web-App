"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import type { Job } from "@/lib/types";
import EditJobForm from "./EditJobForm";
import { currency, statusLabels } from "./jobLabels";
import styles from "./JobList.module.css";

type JobListProps = {
  jobs: Job[];
  onUpdate: (job: Job) => void;
  onDelete: (id: string) => void;
  onReorder: (draggedId: string, targetId: string) => void;
};

export default function JobList({
  jobs,
  onUpdate,
  onDelete,
  onReorder,
}: JobListProps) {
  if (jobs.length === 0) {
    return <p className={styles.empty}>No jobs match this filter.</p>;
  }

  return (
    <>
      <ul className={styles.list}>
        {jobs.map((job) => (
          <JobRow
            key={job.id}
            job={job}
            onUpdate={onUpdate}
            onDelete={onDelete}
            onReorder={onReorder}
          />
        ))}
      </ul>
      <p className={styles.hint}>
        Double-click a title to rename it. Drag a row to reorder.
      </p>
    </>
  );
}

function JobRow({
  job,
  onUpdate,
  onDelete,
  onReorder,
}: {
  job: Job;
  onUpdate: (job: Job) => void;
  onDelete: (id: string) => void;
  onReorder: (draggedId: string, targetId: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(job.title);
  // The new title, shown while its PUT is in flight. null = show job.title.
  const [pendingTitle, setPendingTitle] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Set when Escape is pressed, so the blur that follows doesn't save.
  const cancelTitleRef = useRef(false);

  async function handleDelete() {
    setIsDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/jobs/${encodeURIComponent(job.id)}`, {
        method: "DELETE",
      });
      // 404 means this server copy never had the job (Vercel memory resets),
      // so there's nothing to delete there: remove it from the browser's list.
      if (!res.ok && res.status !== 404) {
        throw new Error(`Request failed with status ${res.status}`);
      }
      onDelete(job.id);
    } catch {
      setError("Could not delete job. Try again.");
      setIsDeleting(false);
    }
  }

  // ---- Inline title editing ----

  function startTitleEdit() {
    setTitleDraft(job.title);
    setError(null);
    cancelTitleRef.current = false;
    setIsEditingTitle(true);
  }

  function handleTitleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.currentTarget.blur(); // blur saves
    } else if (event.key === "Escape") {
      cancelTitleRef.current = true;
      event.currentTarget.blur();
    }
  }

  async function handleTitleBlur() {
    setIsEditingTitle(false);
    const newTitle = titleDraft.trim();
    if (cancelTitleRef.current || newTitle === "" || newTitle === job.title) {
      return; // Escape, empty or unchanged: keep the old title
    }

    setPendingTitle(newTitle);
    try {
      const res = await fetch(`/api/jobs/${encodeURIComponent(job.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
      });
      // 404: this server copy doesn't have the job (Vercel memory resets),
      // so rename it in the browser's saved list instead.
      if (res.status === 404) {
        onUpdate({ ...job, title: newTitle });
        return;
      }
      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }
      onUpdate((await res.json()) as Job);
    } catch {
      setError("Could not rename job. Title restored.");
    } finally {
      setPendingTitle(null);
    }
  }

  // ---- Drag to reorder ----

  const canDrag = !isEditing && !isEditingTitle;

  if (isEditing) {
    return (
      <li className={`${styles.row} ${styles.editing}`}>
        <EditJobForm
          job={job}
          onSaved={(updated) => {
            onUpdate(updated);
            setIsEditing(false);
          }}
          onCancel={() => setIsEditing(false)}
        />
      </li>
    );
  }

  return (
    <li
      className={styles.row}
      draggable={canDrag}
      onDragStart={(event) => event.dataTransfer.setData("text/plain", job.id)}
      onDragOver={(event) => event.preventDefault()} // allow dropping here
      onDrop={(event) => {
        event.preventDefault();
        const draggedId = event.dataTransfer.getData("text/plain");
        if (draggedId && draggedId !== job.id) onReorder(draggedId, job.id);
      }}
    >
      <span
        className={`${styles.dot} ${styles[job.status]}`}
        title={statusLabels[job.status]}
        aria-hidden="true"
      />
      <span className={styles.srOnly}>{statusLabels[job.status]}:</span>
      <Link href={`/jobs/${job.id}`} prefetch={false} className={styles.id}>
        {job.id}
      </Link>

      {isEditingTitle ? (
        <input
          className={styles.titleInput}
          value={titleDraft}
          onChange={(event) => setTitleDraft(event.target.value)}
          onKeyDown={handleTitleKeyDown}
          onBlur={handleTitleBlur}
          aria-label="Job title"
          autoFocus
        />
      ) : (
        <span className={styles.title} onDoubleClick={startTitleEdit}>
          {pendingTitle ?? job.title}
        </span>
      )}

      <span className={styles.client}>{job.client}</span>
      <span className={styles.price}>{currency.format(job.price)}</span>

      <span className={styles.actions}>
        <button
          type="button"
          className={styles.action}
          onClick={() => {
            setError(null);
            setIsEditing(true);
          }}
          disabled={isDeleting}
        >
          Edit
        </button>
        <button
          type="button"
          className={`${styles.action} ${styles.danger}`}
          onClick={handleDelete}
          disabled={isDeleting}
        >
          {isDeleting ? "Deleting…" : "Delete"}
        </button>
      </span>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </li>
  );
}
