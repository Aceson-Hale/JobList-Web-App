"use client";

import { useState, type FormEvent } from "react";
import type { Job } from "@/lib/types";
import { statusLabels, statusOrder } from "./jobLabels";
import styles from "./EditJobForm.module.css";

// Wait-for-server: the list only changes once the API has answered. A 404
// still counts as saved (see handleSubmit), so edits work on Vercel too.
export default function EditJobForm({
  job,
  onSaved,
  onCancel,
}: {
  job: Job;
  onSaved: (job: Job) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(job.title);
  const [client, setClient] = useState(job.client);
  const [status, setStatus] = useState<Job["status"]>(job.status);
  const [price, setPrice] = useState(String(job.price));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);

    // Trimmed the same way the API trims them, so a local save matches.
    const changes = {
      title: title.trim(),
      client: client.trim(),
      status,
      price: price === "" ? 0 : Number(price),
    };

    try {
      const res = await fetch(`/api/jobs/${encodeURIComponent(job.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      // 404 = the edit was valid (bad input gets a 400 first), but this
      // server's in-memory list doesn't have the job, as happens on Vercel.
      // The browser's saved list is the real copy, so apply the edit there.
      if (res.status === 404) {
        onSaved({ ...job, ...changes });
        return;
      }
      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }
      onSaved((await res.json()) as Job);
    } catch {
      // Keep the form open with the user's changes so they can retry.
      setError("Could not save changes. Try again.");
      setIsSaving(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <fieldset className={styles.fields} disabled={isSaving}>
        <label className={styles.field}>
          <span>Title</span>
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            autoFocus
          />
        </label>
        <label className={styles.field}>
          <span>Client</span>
          <input
            type="text"
            value={client}
            onChange={(event) => setClient(event.target.value)}
          />
        </label>
        <label className={`${styles.field} ${styles.narrow}`}>
          <span>Status</span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as Job["status"])}
          >
            {statusOrder.map((value) => (
              <option key={value} value={value}>
                {statusLabels[value]}
              </option>
            ))}
          </select>
        </label>
        <label className={`${styles.field} ${styles.narrow}`}>
          <span>Price ($)</span>
          <input
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
          />
        </label>
        <div className={styles.buttons}>
          <button type="submit" className={styles.save}>
            {isSaving ? "Saving…" : "Save"}
          </button>
          <button type="button" className={styles.cancel} onClick={onCancel}>
            Cancel
          </button>
        </div>
      </fieldset>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
